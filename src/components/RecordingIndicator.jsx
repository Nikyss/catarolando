import { forwardRef } from 'react';

const RecordingIndicator = forwardRef((props, ref) => (
  <div className="title" id="recording-indicator" ref={ref}>
    Toque, cante ou cantarole uma música
  </div>
));

export default RecordingIndicator;
