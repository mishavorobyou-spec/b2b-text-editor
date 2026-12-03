import {useRef,useState} from 'react';
import type {Editor as TiptapEditor} from '@tiptap/react';
import {Button, Segmented, Select, Switch} from 'antd';
import {TextEditor} from '../../Editor';
import {insertDemoText} from '../../demoText';
import {DemoTextFooter} from '../../DemoTextFooter';
import type {ToolOrderItem} from '../../ToolPanels';
import './license-section.css';

const contentTools:ToolOrderItem[]=['textType','font','fontSize','builtin-format','bold','italic','underline','strike','clear','builtin-color','highlight','color','builtin-paragraph','shiftRight','shiftLeft','lineHeight','builtin-insert','link','builtin-edit','copy','paste','cut','undo','redo'];
const concealedContentTools:ToolOrderItem[]=['textType','font','fontSize','builtin-format','bold','italic','underline','clear','fillColor','strike','builtin-insert','link','builtin-edit','copy','paste','cut','undo','redo','builtin-paragraph','shiftRight','shiftLeft'];
const sampleText='В рамках спецификации современных стандартов, элементы политического процесса представляют собой не что иное, как квинтэссенцию победы маркетинга над разумом и должны быть заблокированы в рамках своих собственных рациональных ограничений! А также непосредственные участники технического прогресса, инициированные исключительно синтетически, представлены в исключительно положительном свете. Современные технологии достигли такого уровня, что повышение уровня гражданского сознания позволяет выполнить важные задания по разработке вывода текущих активов. Господа, высокое качество позиционных исследований в значительной степени обусловливает важность своевременного выполнения сверхзадачи.\n\nИдейные соображения высшего порядка, а также новая модель организационной деятельности играет определяющее значение для глубокомысленных рассуждений. В целом, конечно, высококачественный прототип будущего проекта требует анализа инновационных методов управления процессами. Кстати, независимые государства могут быть преданы социально-демократической анафеме.';

function LicenseContent({label,required=false,initialDark=false,toolOrder,editorRef,onFocusEditor}:{label:string;required?:boolean;initialDark?:boolean;toolOrder:ToolOrderItem[];editorRef:{current:TiptapEditor|null};onFocusEditor:()=>void}){
 const [dark,setDark]=useState(initialDark);
 const [value,setValue]=useState(sampleText);
 return <section className="license-content-field" aria-label={label}>
  <div className="license-content-heading"><label>{required&&<span className="license-required">* </span>}{label}</label><div className="license-dark-control"><Switch size="small" checked={dark} onChange={setDark} aria-label={`Тёмная тема: ${label}`}/><span>Тёмная тема</span></div></div>
  <div className={`license-editor${dark?' license-editor-dark':''}`} onFocusCapture={onFocusEditor}><TextEditor value={value} onChange={setValue} layout="One" density="High" tools="Full" section="license" customMode toolOrder={toolOrder} placeholder="Введите текст" editorRef={editorRef}/></div>
 </section>;
}

export function LicenseSection(){
 const mainEditor=useRef<TiptapEditor|null>(null);
 const concealedEditor=useRef<TiptapEditor|null>(null);
 const activeEditor=useRef<TiptapEditor|null>(null);
 return <section className="license-section" aria-label="Лицензия">
  <h1>Создать лицензию</h1>
  <div className="license-muted"><h2>Информация о выданной лицензии</h2><p>Выберите регулятора, который выдал лицензию, и категории продуктов, на которые она распространяется</p><div className="license-meta-row"><label>Регулятор<Select disabled placeholder="Выберите"/><Button disabled>Добавить регулятора</Button></label><label>Категория<Select disabled placeholder="Выберите"/><Button disabled>Добавить категорию</Button></label></div></div>
  <div className="license-type"><h2>Выберите тип лицензии для заполнения</h2><p>Настройки для типов лицензий</p><Segmented disabled block options={['Изображение регулятора','Текст','Ссылка на изображение регулятора','Скрипт регулятора','iFrame']} value="Текст"/></div>
  <LicenseContent label="Содержимое" required toolOrder={contentTools} editorRef={mainEditor} onFocusEditor={()=>{activeEditor.current=mainEditor.current;}}/>
  <LicenseContent label="Содержимое скрываемое" initialDark toolOrder={concealedContentTools} editorRef={concealedEditor} onFocusEditor={()=>{activeEditor.current=concealedEditor.current;}}/>
  <div className="license-muted license-restrictions"><h2>Настройка ограничений</h2><p>Лицензия доступна по умолчанию всем языкам, гео и доменам.<br/>Если ограничений не предусмотрено — не включайте настройку.<br/>Для ограничения доступа — включите и выберите значения.</p>{['Ограничения по гео','Ограничения по языкам','Ограничения по доменам'].map(name=><div className="license-restriction" key={name}><strong>{name}</strong><span><Switch disabled size="small"/> Включить настройку</span></div>)}</div>
  <DemoTextFooter onAdd={()=>insertDemoText(activeEditor.current??mainEditor.current)} onClear={()=>(activeEditor.current??mainEditor.current)?.commands.clearContent()}/>
 </section>;
}
