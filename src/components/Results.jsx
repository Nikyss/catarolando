function EmptyResults() {
  return (
    <div className="no-results">
      {[0, 1].map((row) => (
        <div className="content-skeleton" key={row} aria-hidden="true">
          <div className="skeleton int-img" />
          <div className="about-skeleton">
            <div className="skeleton int-title" />
            <div className="skeleton int-subtitle" />
          </div>
        </div>
      ))}
      <div className="no-results-text">
        <h2>Você ainda não Cantarolou</h2>
        <p>Cantarole uma música. É quase como magia, mas sem varinha!</p>
      </div>
    </div>
  );
}

export default function Results({ songs, onClear }) {
  if (!songs.length) return <EmptyResults />;

  return (
    <>
      <ul className="results-content">
        {songs.map((song) => (
          <li className="song-result" key={song.url}>
            <a className="song-link" href={song.url} target="_blank" rel="noreferrer">
              {song.thumbnail ? (
                <img className="album-image" src={song.thumbnail} alt="" />
              ) : (
                <span className="album-image" />
              )}
              <span className="song-info">
                <span className="song-title">{song.title}</span>
                <span className="song-artists">{song.artist}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <button type="button" className="clear-button" onClick={onClear}>
        Limpar lista
      </button>
    </>
  );
}
