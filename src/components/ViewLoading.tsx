type ViewLoadingProps = {
  label: string
}

export function ViewLoading({ label }: ViewLoadingProps) {
  return (
    <div className="view-loading" role="status">
      <span className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}
