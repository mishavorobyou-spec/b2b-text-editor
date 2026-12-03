import {Button} from 'antd';

export function DemoTextFooter({onAdd,onClear,clearDisabled=false}:{onAdd:()=>void;onClear:()=>void;clearDisabled?:boolean}){
 return <div className="workspace-footer">
  <span>Выделите текст и примените оформление, выравнивание, список или интервалы. Без выделения команда действует в текущей позиции.</span>
  <div className="workspace-actions"><Button type="primary" onClick={onAdd}>Добавить текст-рыбу</Button><Button type="text" onClick={onClear} disabled={clearDisabled}>Очистить текст</Button></div>
 </div>;
}
