import { forwardRef } from 'react';

const RecordButton = forwardRef((props, ref) => (
  <div className="record-button" id="start-record-btn" alt="Botão para inicar a cantarolar" ref={ref}>
    <div className="wave">
      <div className="box box1"></div>
      <div className="box box2"></div>
      <div className="box box3"></div>
      <div className="box box4"></div>
      <div className="box box5"></div>
    </div>
  </div>
));

export default RecordButton;
