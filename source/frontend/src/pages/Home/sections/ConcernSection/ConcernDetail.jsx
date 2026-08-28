export default function ConcernDetail({ concern, imageSrc }) {
  return (
    <article className="concern-detail is-switching" aria-live="polite" key={concern.title}>
      <img className="detail-visual" src={imageSrc} alt="" />
      <span className="detail-badge">Nhu cầu thường gặp</span>
      <h3 id="concernTitle">{concern.title}</h3>
      <p id="concernDesc">{concern.desc}</p>
      <div className="detail-block signs-block">
        <h4>Dấu hiệu bạn có thể đang gặp:</h4>
        <ul id="concernSigns">
          {concern.signs.map((sign) => (
            <li key={sign}>{sign}</li>
          ))}
        </ul>
      </div>
      <div className="detail-block">
        <h4>Sơn Tâm có thể hỗ trợ:</h4>
        <p id="concernSupport">{concern.support}</p>
      </div>
    </article>
  );
}
