import {useRef,useState} from 'react';
import type {Editor as TiptapEditor} from '@tiptap/react';
import {Alert, Button, Input, Radio, Select, Tooltip} from 'antd';
import {QuestionCircleOutlined} from '@ant-design/icons';
import {TextEditor} from '../../Editor';
import {insertDemoText} from '../../demoText';
import {DemoTextFooter} from '../../DemoTextFooter';
import type {ToolOrderItem} from '../../ToolPanels';
import './guidelines-section.css';

const guidelineTools:ToolOrderItem[]=['textType','builtin-format','bold','italic','underline','strike','clear','builtin-color','cellColor','highlight','color','builtin-paragraph','alignment','list','paragraph','lineHeight','builtin-insert','link','table','image','builtin-edit','search','copy','paste','cut','undo','redo'];

export function GuidelinesSection(){
 const [language,setLanguage]=useState<'ru'|'en'>('ru');
 const [titles,setTitles]=useState({ru:'Начало работы с AMP страницами',en:''});
 const [body,setBody]=useState({ru:'',en:''});
 const [video,setVideo]=useState<File|null>(null);
 const fileInput=useRef<HTMLInputElement|null>(null);
 const editorRefs=useRef<Record<'ru'|'en',{current:TiptapEditor|null}>>({ru:{current:null},en:{current:null}});
 const title=titles[language];
 return <section className="guidelines-section" aria-label="Гайдлайны">
  <h1>Редактировать гайдлайн</h1>
  <Alert type="warning" showIcon message="Гайдлайн создается, как черновик. Чтобы опубликовать гайдлайн необходимо заполнить поля «Разрешения», «Заголовок», «Тело гайдлайна» для всех языков"/>
  <div className="guidelines-content">
   <aside className="guidelines-settings" aria-label="Основные настройки"><h2>Основные настройки</h2>
    <label><span className="guidelines-required">* </span>Внутреннее название<Input value="Введение" disabled/></label>
    <label><span className="guidelines-required">* </span>Slug<Input value="vvedenie" disabled/></label>
    <label>Родитель <Tooltip title="Родительский раздел гайдлайна"><QuestionCircleOutlined/></Tooltip><Select disabled value="Начало работы" options={[{value:'Начало работы',label:'Начало работы'}]}/></label>
    <label>Разрешения<Select disabled mode="multiple" value={['permition-1','permition-2','permition-3','permition-4','permition-5','permition-6','permition-7','permition-8']} options={Array.from({length:8},(_,index)=>({value:`permition-${index+1}`,label:`permition-${index+1}`}))}/></label>
    <label>Якорная ссылка <Tooltip title="Якорь для перехода к гайдлайну"><QuestionCircleOutlined/></Tooltip><Select disabled value="AMP страницы" options={[{value:'AMP страницы',label:'AMP страницы'}]}/></label>
   </aside>
   <div className="guidelines-main"><h2>Наполнение гайдлайна</h2>
    <div className="guidelines-field"><span>Язык</span><Radio.Group className="guidelines-languages" value={language} onChange={event=>setLanguage(event.target.value)}><Radio.Button value="ru">Русский</Radio.Button><Radio.Button value="en">Английский</Radio.Button></Radio.Group></div>
    <label className="guidelines-field">Заголовок<Input value={title} maxLength={100} showCount onChange={event=>setTitles(current=>({...current,[language]:event.target.value}))}/></label>
    <div className="guidelines-field"><label>Тело гайдлайна</label>{(['ru','en'] as const).map(lang=><div className="guidelines-editor" key={lang} hidden={language!==lang}><TextEditor value={body[lang]} onChange={value=>setBody(current=>({...current,[lang]:value}))} layout="One" density="High" tools="Full" section="guidelines" customMode toolOrder={guidelineTools} placeholder="Введите текст" editorRef={editorRefs.current[lang]}/></div>)}</div>
    <div className="guidelines-field"><label>Видеоинструкция</label><input ref={fileInput} type="file" accept="video/*" className="guidelines-file-input" onChange={event=>setVideo(event.target.files?.[0]??null)}/><div className="guidelines-upload" role="button" tabIndex={0} onClick={()=>fileInput.current?.click()} onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();fileInput.current?.click();}}} onDragOver={event=>event.preventDefault()} onDrop={event=>{event.preventDefault();const file=event.dataTransfer.files[0];if(file?.type.startsWith('video/'))setVideo(file);}}><img src="/icons/guideline-upload.svg" alt=""/><span>{video?video.name:'Щелкните или перетащите файл в эту область для загрузки.'}</span><small>Поддерживаются видеофайлы</small></div>{video&&<Button size="small" onClick={()=>{setVideo(null);if(fileInput.current)fileInput.current.value='';}}>Удалить видео</Button>}</div>
   </div>
  </div>
  <DemoTextFooter onAdd={()=>insertDemoText(editorRefs.current[language].current)} onClear={()=>editorRefs.current[language].current?.commands.clearContent()} clearDisabled={!body[language]}/>
 </section>;
}
