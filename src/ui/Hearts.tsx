const Heart = ({ full }: { full: boolean }) => (
  <svg className={full ? '' : 'gone'} width="28" height="24" viewBox="0 0 7 6" shapeRendering="crispEdges" aria-hidden="true">
    <path fill="#fb7185" d="M1 0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0V1h1z" /><path fill="#fecdd3" d="M1 1h1v1H1z" />
  </svg>
)
export const Hearts = ({ left, of }: { left: number; of: number }) =>
  <span className="hearts" role="img" aria-label={`${left} of ${of} hearts left`}>{Array.from({ length: of }, (_, i) => <Heart key={i} full={i < left} />)}</span>
