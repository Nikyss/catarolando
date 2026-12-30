import { forwardRef } from 'react';

const Results = forwardRef(({ hasResults }, ref) => (
  <div className="results-content" id="results" ref={ref}>
    {hasResults ? (
      <div className="results-content" id="results" style={{ display: 'none' }} ref={ref}></div>
    ) : (
      <div className="no-results">
        <div className="no-results-text">
          <div>
            <h2>Você ainda não Cantarolou</h2>
            <p>Faça o cantarolo das músicas. É quase como magia, mas sem varinha!</p>
          </div>
        </div>
        <div className="content-skeleton">
          <div className="skeleton shimmer int-img"></div>
          <div className="about-skeleton">
            <div className="skeleton shimmer int-title"></div>
            <div className="skeleton shimmer int-subtitle"></div>
          </div>
        </div>
        <div className="content-skeleton">
          <div className="skeleton-two shimmer int-img"></div>
          <div className="about-skeleton">
            <div className="skeleton shimmer int-title"></div>
            <div className="skeleton shimmer int-subtitle"></div>
          </div>
        </div>
      </div>
    )}
  </div>
));

export default Results;
