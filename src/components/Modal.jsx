export function Modal({ title, children, onClose, wide = false }) {
  return <div className="modal-backdrop" role="presentation"><section className={`modal ${wide ? 'modal--wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby="modal-title"><div className="modal__header"><h2 id="modal-title">{title}</h2>{onClose ? <button className="icon-button" onClick={onClose} aria-label="Close">×</button> : null}</div>{children}</section></div>;
}
