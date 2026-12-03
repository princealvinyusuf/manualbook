#!/usr/bin/env bash
# Updates the Portal Panduan Karirhub site on the VPS from the main branch on GitHub.
#
# It is started by update.sh in the site folder (a copy of ops/update.sh.example):
#
#   ./update.sh            fetch the latest main, check it, build it, install it
#   ./update.sh pulihkan   put the site back to the most recent backup
#
# What a run does:
#   1. Moves the build folder (a git checkout outside the site folder) to origin/main.
#   2. Runs npm ci and npm run check (lint, tests, build). If anything fails, the site
#      folder is never touched. If the site already serves this exact build, the run stops
#      here, so backups only ever hold the state before a real change.
#   3. Backs up the site files that are about to be overwritten, keeping the newest few.
#   4. Copies the build in. index.html goes last, in a single rename, so a visitor never
#      gets a page that points at files that are not there yet.
#   5. Compares the site folder with the build and writes a line to riwayat.log.
#
# Old files in assets/ are left in place on purpose: a visitor who still has the previous
# version open can keep loading the handbook, which is fetched later as its own file.
#
# Optional settings (environment variables):
#   MANUALBOOK_BUILD_DIR    build folder                     (default ~/manualbook-build)
#   MANUALBOOK_BACKUP_DIR   backups and riwayat.log          (default ~/manualbook-backup)
#   MANUALBOOK_KEEP         number of backups to keep        (default 3)
#
# Everything runs from main(), and the last line calls it and exits in one go, so bash has
# read the whole file before step 1 replaces it with the copy from main.

set -euo pipefail

say() { printf '%s\n' "$*"; }

step() {
  current_step="$1"
  printf '\n[%s] %s\n' "$1" "$2"
}

fail() {
  printf '\nGAGAL: %s\n' "$*" >&2
  reported=1
  exit 1
}

usage_hint='Pakai ./update.sh untuk memasang main terbaru, atau ./update.sh pulihkan untuk kembali ke cadangan terakhir.'

current_step='persiapan'
phase='persiapan'
reported=''
lock_dir=''
work_dir=''

on_exit() {
  local status=$?
  [ -z "$work_dir" ] || rm -rf "$work_dir" || true
  [ -z "$lock_dir" ] || rmdir "$lock_dir" 2>/dev/null || true
  [ "$status" -eq 0 ] && return 0
  [ -n "$reported" ] || printf '\nGAGAL di langkah %s.\n' "$current_step" >&2
  case "$phase" in
    persiapan) say 'Situs live tidak berubah.' >&2 ;;
    salin) say 'index.html belum diganti, jadi halaman yang tampil masih versi sebelumnya.' >&2 ;;
    periksa) say 'Untuk kembali ke versi sebelumnya: ./update.sh pulihkan' >&2 ;;
  esac
  return "$status"
}

take_lock() {
  local lock="${TMPDIR:-/tmp}/manualbook-update.lock"
  if ! mkdir "$lock" 2>/dev/null; then
    fail "update.sh lain sedang berjalan. Bila yakin tidak ada, hapus kuncinya: rmdir $lock"
  fi
  lock_dir="$lock"
}

# Copies a finished site (a build, or an unpacked backup) into the site folder. Everything
# else goes first; index.html is swapped in last with a rename, which is atomic.
install_tree() {
  local from="$1" to="$2" entry name
  for entry in "$from"/* "$from"/.[!.]*; do
    [ -e "$entry" ] || continue
    name="${entry##*/}"
    [ "$name" = 'index.html' ] && continue
    cp -R "$entry" "$to/"
  done
  cp "$from/index.html" "$to/.index.html.baru"
  mv -f "$to/.index.html.baru" "$to/index.html"
}

# Prints every file under $1 that is missing from, or different in, $2.
diff_tree() {
  local from="$1" to="$2" file
  (cd "$from" && find . -type f) | while IFS= read -r file; do
    cmp -s "$from/$file" "$to/$file" || say "  ${file#./}"
  done
}

backups() {
  # Names carry a sortable timestamp, so the glob lists them oldest first.
  local files=("$backup_dir"/situs-*.tar.gz)
  [ -e "${files[0]}" ] && printf '%s\n' "${files[@]}"
  return 0
}

log_line() {
  mkdir -p "$backup_dir"
  printf '%s\t%s\n' "$(date '+%Y-%m-%d %H:%M:%S %z')" "$*" >>"$backup_dir/riwayat.log"
}

deploy() {
  step 1/5 'Mengambil main terbaru dari GitHub'
  [ -e "$build_dir/.git" ] || fail "Folder build $build_dir belum ada atau bukan folder git."
  if [ -n "$(git -C "$build_dir" status --porcelain --untracked-files=no)" ]; then
    fail "Folder build punya perubahan lokal. Periksa dengan: git -C $build_dir status"
  fi
  git -C "$build_dir" fetch --quiet --prune origin
  local target head
  target="$(git -C "$build_dir" rev-parse --verify --quiet 'origin/main^{commit}')" ||
    fail 'origin/main tidak ditemukan di folder build.'
  head="$(git -C "$build_dir" rev-parse --verify 'HEAD^{commit}')"
  if [ "$head" != "$target" ]; then
    local script_changed=''
    git -C "$build_dir" diff --quiet "$head" "$target" -- ops/update.sh || script_changed=1
    git -C "$build_dir" checkout --quiet --detach "$target"
    if [ -n "$script_changed" ] && [ -z "${MANUALBOOK_REEXEC:-}" ]; then
      say 'Skrip update.sh ikut berubah di main; melanjutkan dengan versi terbarunya.'
      MANUALBOOK_REEXEC=1 exec bash "$build_dir/ops/update.sh" "$site_dir" pasang
    fi
  fi

  take_lock
  local version short subject
  version="$(cd "$build_dir" && node -p "JSON.parse(require('fs').readFileSync('package.json', 'utf8')).version")"
  short="$(git -C "$build_dir" rev-parse --short HEAD)"
  subject="$(git -C "$build_dir" log -1 --format=%s)"
  say "main: $short $subject (versi $version)"

  step 2/5 'Memasang dependensi, lalu npm run check (lint, tes, build)'
  (cd "$build_dir" && npm ci --no-audit --no-fund --loglevel=error)
  (cd "$build_dir" && npm run check)
  local dist="$build_dir/dist" ref
  [ -f "$dist/index.html" ] || fail 'Build tidak menghasilkan dist/index.html.'
  while IFS= read -r ref; do
    [ -f "$dist/$ref" ] || fail "dist/index.html menunjuk $ref, tetapi berkasnya tidak ada."
  done < <(grep -oE '(src|href)="\./[^"?#]+' "$dist/index.html" | sed -E 's/^(src|href)="\.\///')

  # A run on an unchanged main must not add a backup: three of those would push out the only
  # copy of the previous version, and pulihkan would bring back what is already live.
  if [ -z "$(diff_tree "$dist" "$site_dir")" ]; then
    log_line "lewati" "v$version" "$short" "situs sudah sama"
    phase='selesai'
    say ''
    say "Situs sudah sama persis dengan main ($short, versi $version)."
    say 'Tidak ada yang dipasang, dan cadangan tidak diubah.'
    return 0
  fi

  step 3/5 "Menyimpan cadangan berkas situs (${keep} terakhir)"
  mkdir -p "$backup_dir"
  local names=() entry name archive
  for entry in "$dist"/* "$dist"/.[!.]*; do
    [ -e "$entry" ] || continue
    name="${entry##*/}"
    [ -e "$site_dir/$name" ] && names+=("$name")
  done
  archive="$backup_dir/situs-$(date +%Y%m%d-%H%M%S).tar.gz"
  tar -czf "$archive.part" -C "$site_dir" "${names[@]}"
  mv -f "$archive.part" "$archive"
  say "Cadangan: $archive ($(du -h "$archive" | cut -f1))"
  local old=()
  mapfile -t old < <(backups)
  if [ "${#old[@]}" -gt "$keep" ]; then
    rm -f -- "${old[@]:0:${#old[@]}-keep}"
  fi

  step 4/5 'Menyalin hasil build ke folder situs'
  phase='salin'
  install_tree "$dist" "$site_dir"
  phase='periksa'

  step 5/5 'Mencocokkan folder situs dengan hasil build'
  local differ
  differ="$(diff_tree "$dist" "$site_dir")"
  if [ -n "$differ" ]; then
    say "$differ" >&2
    fail 'Berkas di atas berbeda dari hasil build.'
  fi
  say "$(cd "$dist" && find . -type f | wc -l | tr -d ' ') berkas sama persis dengan hasil build."

  # The server may not be able to reach its own public address, so this is only a note.
  local url main_js page
  url="$(grep -m1 -oE '<link rel="canonical" href="[^"]+"' "$dist/index.html" | sed -E 's/.*href="//; s/"$//' || true)"
  main_js="$(grep -m1 -oE 'assets/index-[^"]+\.js' "$dist/index.html" || true)"
  if [ -n "$url" ] && [ -n "$main_js" ] && command -v curl >/dev/null; then
    page="$(curl -fsSL --max-time 20 "$url?cek=$short" 2>/dev/null || true)"
    if [[ "$page" == *"$main_js"* ]]; then
      say "Alamat publik sudah menyajikan versi ini: $url"
    else
      say "Belum bisa dipastikan dari server ini. Cek di browser: $url"
    fi
  fi

  log_line "pasang" "v$version" "$short" "${archive##*/}"
  phase='selesai'
  say ''
  say "Selesai. Portal Panduan Karirhub versi $version ($short) sudah terpasang."
  say 'Kalau ada masalah: ./update.sh pulihkan'
}

restore() {
  local files=()
  mapfile -t files < <(backups)
  [ "${#files[@]}" -gt 0 ] || fail "Belum ada cadangan di $backup_dir."
  local latest="${files[${#files[@]}-1]}"
  take_lock

  step 1/3 "Membuka cadangan ${latest##*/}"
  work_dir="$(mktemp -d "${TMPDIR:-/tmp}/manualbook-pulihkan.XXXXXX")"
  tar -xzf "$latest" -C "$work_dir"
  [ -f "$work_dir/index.html" ] || fail 'Cadangan ini tidak berisi index.html.'

  step 2/3 'Mengembalikan berkas ke folder situs'
  phase='salin'
  install_tree "$work_dir" "$site_dir"
  phase='periksa'

  step 3/3 'Mencocokkan folder situs dengan cadangan'
  local differ
  differ="$(diff_tree "$work_dir" "$site_dir")"
  if [ -n "$differ" ]; then
    say "$differ" >&2
    fail 'Berkas di atas berbeda dari cadangan.'
  fi

  log_line "pulihkan" "${latest##*/}"
  phase='selesai'
  say ''
  say "Selesai. Situs kembali ke isi cadangan ${latest##*/}."
  say 'Perbaiki main dulu sebelum ./update.sh berikutnya, karena perintah itu memasang main terbaru lagi.'
}

main() {
  trap on_exit EXIT
  trap 'exit 129' HUP
  trap 'exit 130' INT
  trap 'exit 143' TERM
  umask 022

  [ "$#" -ge 1 ] || fail 'Jalankan lewat update.sh di folder situs.'
  [ "$#" -le 2 ] || fail "Terlalu banyak argumen. $usage_hint"
  local action="${2:-pasang}"
  case "$action" in
    pasang | pulihkan) ;;
    *) fail "Perintah tidak dikenal: $action. update.sh selalu memasang main terbaru. $usage_hint" ;;
  esac

  site_dir="$(cd "$1" && pwd)" || fail "Folder situs $1 tidak ditemukan."
  build_dir="${MANUALBOOK_BUILD_DIR:-$HOME/manualbook-build}"
  backup_dir="${MANUALBOOK_BACKUP_DIR:-$HOME/manualbook-backup}"
  keep="${MANUALBOOK_KEEP:-3}"

  [[ "$keep" =~ ^[1-9][0-9]*$ ]] || fail 'MANUALBOOK_KEEP harus angka 1 atau lebih.'
  case "$site_dir" in
    / | "$HOME") fail "Folder situs tidak boleh $site_dir." ;;
  esac
  case "$site_dir/" in
    "$build_dir"/*) fail 'update.sh harus berada di folder situs, bukan di folder build.' ;;
  esac
  [ -f "$site_dir/index.html" ] ||
    fail "Folder $site_dir belum berisi situs (tidak ada index.html). Pastikan update.sh berada di folder situs."
  local tool
  for tool in git node npm tar cmp find mktemp; do
    command -v "$tool" >/dev/null || fail "Perintah $tool tidak ditemukan di server."
  done

  case "$action" in
    pasang) deploy ;;
    pulihkan) restore ;;
  esac
}

main "$@"; exit
