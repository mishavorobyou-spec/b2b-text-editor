import {useEffect,useRef,useState} from 'react';
import type {Editor as TiptapEditor} from '@tiptap/react';
import {CheckOutlined, DeleteOutlined, HolderOutlined, InfoCircleFilled, SearchOutlined, UpOutlined} from '@ant-design/icons';
import {Input, Select, Tooltip} from 'antd';
import {TextEditor} from '../../Editor';
import {insertDemoText} from '../../demoText';
import {DemoTextFooter} from '../../DemoTextFooter';
import type {ToolOrderItem} from '../../ToolPanels';
import {seoCustomVariables,seoDateGroupRoots,seoGroupVariables,seoSystemVariables,seoVariableText,type SeoDateGroup} from './seoVariables';
import './seo-modules.css';

type SeoField='title'|'description'|'h1'|'content'|'faqTitle'|'question1'|'answer1'|'question2'|'answer2';
type SeoInlineField=Exclude<SeoField,'content'|'answer1'|'answer2'>;
type SeoValues=Record<SeoField,string>;
const initialValues:SeoValues={title:'Ставки на спорт онлайн – {{partner_name}}',description:'Ставки на спорт онлайн – {{partner_name}}',h1:'Ставки на спорт онлайн – {{partner_name}}',content:'Ведущий онлайн оператор {{partner_name}} удивляет своих поклонников обширной линией и разнообразием спортивных дисциплин. Беттинг платформа идет в ногу со временем и предлагает клиентам оформлять ставки на новые виды.\n\nФункциональный и удобный в использовании официальный веб-сайт компании позволит быстро и легко оформить выгодные ставки на нарды.',faqTitle:'FAQ – {{partner_name}}',question1:'Как создать аккаунт {{partner_name}}?',answer1:'Чтобы создать аккаунт {{partner_name}}, бетторам нужно зайти на официальный сайт и в правом верхнем углу выбрать пункт «Регистрация».',question2:'',answer2:''};
const seoAnswerTools:ToolOrderItem[]=['textType','builtin-format','bold','italic','underline','strike','clear','builtin-paragraph','alignment','orderedList','bulletList','builtin-insert','link','table','image','seoImage','content','builtin-edit','undo','redo'];

function SeoTagInput({label,value,onChange,editorRef,onFocusEditor}:{label:string;value:string;onChange:(value:string)=>void;editorRef:{current:TiptapEditor|null};onFocusEditor:()=>void}){
 return <div className="seo-tag-input" role="group" aria-label={label} onFocusCapture={onFocusEditor} onKeyDownCapture={event=>{if(event.key==='Enter')event.preventDefault();}} onPasteCapture={event=>{const text=event.clipboardData.getData('text/plain');if(!text)return;event.preventDefault();editorRef.current?.chain().focus().insertContent(text.replace(/\s*\n\s*/g,' ')).run();}}>
  <TextEditor value={value} onChange={onChange} placeholder="Введите" layout="One" density="Short" tools="Short" iconSize={16} section="seo" toolOrder={[]} customMode seoVariables editorRef={editorRef}/>
 </div>;
}

export function SeoModules({imageMode,visible=true}:{imageMode:'standard'|'seo';visible?:boolean}){
 useEffect(()=>{window.dispatchEvent(new Event('content-settings-inline-close'));},[visible]);
 const [values,setValues]=useState<SeoValues>(initialValues);
 const [query,setQuery]=useState('');
 const [filter,setFilter]=useState<'all'|'system'|'custom'|'date'>('all');
 const [systemOpen,setSystemOpen]=useState(true);
 const [customOpen,setCustomOpen]=useState(true);
 const [activeGroup,setActiveGroup]=useState<SeoDateGroup>('match_date');
 const [dragging,setDragging]=useState('');
 const activeEditor=useRef<TiptapEditor|null>(null);
 const activeAnswer=useRef<'content'|1|2|null>(null);
 const inlineEditors=useRef<Record<SeoInlineField,{current:TiptapEditor|null}>>({title:{current:null},description:{current:null},h1:{current:null},faqTitle:{current:null},question1:{current:null},question2:{current:null}});
 const contentEditor=useRef<TiptapEditor|null>(null);
 const firstAnswerEditor=useRef<TiptapEditor|null>(null);
 const secondAnswerEditor=useRef<TiptapEditor|null>(null);
 const update=(field:SeoField,value:string)=>setValues(current=>({...current,[field]:value}));
 const inlineField=(field:SeoInlineField,label:string)=><SeoTagInput label={label} value={values[field]} onChange={value=>update(field,value)} editorRef={inlineEditors.current[field]} onFocusEditor={()=>{activeEditor.current=inlineEditors.current[field].current;activeAnswer.current=null;}}/>;
 const insertAtCursor=(name:string,custom=false)=>{
  const editor=activeEditor.current??contentEditor.current;
  editor?.chain().focus().insertContent({type:'seoVariable',attrs:{name,kind:custom?'custom':'system'}}).run();
 };
 const matches=(name:string)=>name.toLocaleLowerCase().includes(query.toLocaleLowerCase());
 const tag=(name:string,group?:SeoDateGroup,custom=false)=><span className="seo-variable-row" key={name}><Tooltip title={name.includes('::')?'Пример: 22.09.2025 09:59':'Перетащите в поле или нажмите для вставки'}><button type="button" className={`seo-variable${custom?' is-custom':''}${dragging===name?' is-dragging':''}${group===activeGroup?' is-active':''}`} draggable aria-label={`Тег ${name}`} onClick={()=>insertAtCursor(name,custom)} onDragStart={event=>{event.dataTransfer.setData('text/plain',seoVariableText(name));event.dataTransfer.setData('application/x-b2b-seo-variable',name);event.dataTransfer.setData('application/x-b2b-seo-variable-kind',custom?'custom':'system');event.dataTransfer.effectAllowed='copy';setDragging(name);}} onDragEnd={()=>setDragging('')}><img src={group===activeGroup?'/icons/seo-variable-drag-active.svg':'/icons/seo-variable-drag.svg'} alt="" draggable={false}/>{name}</button></Tooltip>{group&&<button type="button" className="seo-variable-expand" aria-label={`Показать варианты ${name}`} aria-expanded={activeGroup===group} onClick={()=>setActiveGroup(group)}><img src="/icons/seo-variable-expand.svg" alt=""/></button>}</span>;
 const variants=seoGroupVariables(activeGroup);
 const showSystem=filter==='all'||filter==='system';
 const showCustom=filter==='all'||filter==='custom';
 const showVariants=filter==='date';
 return <section className="seo-modules" data-content-settings-scope aria-label="SEO модули">
  <h1>Создать настройку</h1>
  <div className="seo-notice"><InfoCircleFilled/><span>Изменения будут применены через час</span><span aria-hidden="true">×</span></div>
  <div className="seo-steps" aria-label="Этапы настройки"><span className="seo-step-done"><CheckOutlined/></span><span>Основные параметры</span><i/><span className="seo-step-current">2</span><span>Настройка мета-тегов и текстов</span></div>
  <div className="seo-context"><span>Домен: ofapnlebeu.com</span><span>Язык: ru – Русский</span><span>Страница: Games → Games - All Games → Game</span></div>
  <div className="seo-content-scroll"><div className="seo-content">
   <div className="seo-fields">
    <h2>Контент</h2>
    <div className="seo-meta-fields"><label>Title{inlineField('title','Title')}</label><label>Description{inlineField('description','Description')}</label></div>
    <label className="seo-h1-field">H1{inlineField('h1','H1')}</label>
    <div className="seo-content-editor"><span>Content</span><div onFocusCapture={()=>{activeAnswer.current='content';activeEditor.current=contentEditor.current;}}><TextEditor value={values.content} onChange={value=>update('content',value)} placeholder="Введите" layout="One" density="High" tools="Short" iconSize={20} section="seo" imageMode={imageMode} toolOrder={seoAnswerTools} customMode seoVariables editorRef={contentEditor}/></div></div>
    <h2>FAQ</h2>
    <label className="seo-faq-heading">Заголовок для FAQ{inlineField('faqTitle','Заголовок для FAQ')}</label>
    {([1,2] as const).map(index=><article className="seo-question-card" key={index}>
     <header><HolderOutlined/><strong>Блок вопроса</strong><DeleteOutlined className="seo-card-delete" aria-hidden="true"/></header>
     <label>Вопрос{inlineField(`question${index}`,`Вопрос ${index}`)}</label>
     <div className="seo-answer-field"><span>Ответ</span><div className="seo-answer-editor" onFocusCapture={()=>{activeAnswer.current=index;activeEditor.current=(index===1?firstAnswerEditor:secondAnswerEditor).current;}}><TextEditor value={values[`answer${index}`]} onChange={value=>update(`answer${index}`,value)} placeholder="Textarea" layout="One" density="High" tools="Short" iconSize={20} section="seo" imageMode={imageMode} toolOrder={seoAnswerTools} customMode seoVariables editorRef={index===1?firstAnswerEditor:secondAnswerEditor}/></div></div>
    </article>)}
   </div>
   <aside className="seo-variable-panel" aria-label="Разрешенные переменные"><div className="seo-variable-heading"><strong>Разрешенные переменные</strong><span>Перетащите необходимые теги в поля контента и FAQ</span></div>
    <div className="seo-variable-controls"><Select value={filter} onChange={setFilter} options={[{value:'all',label:'Все плейсхолдеры'},{value:'system',label:'Системные'},{value:'custom',label:'Кастомные'},{value:'date',label:'Форматы даты'}]}/><Input aria-label="Поиск по тегам" placeholder="Поиск по тегам" value={query} onChange={event=>setQuery(event.target.value)} suffix={<SearchOutlined/>}/></div>
    <div className={`seo-variable-list${showVariants?' is-date':''}`}><div className="seo-variable-groups">{showSystem&&<><button className="seo-variable-group-heading" type="button" onClick={()=>setSystemOpen(!systemOpen)}>Системные <span>{seoSystemVariables.length}</span><UpOutlined className={systemOpen?'':'is-closed'}/></button>{systemOpen&&<div className="seo-system-tags">{seoSystemVariables.filter(matches).map(name=>tag(name))}</div>}</>}{showCustom&&<><button className="seo-variable-group-heading" type="button" onClick={()=>setCustomOpen(!customOpen)}>Кастомные <span>{seoCustomVariables.length}</span><UpOutlined className={customOpen?'':'is-closed'}/></button>{customOpen&&<div className="seo-system-tags">{seoCustomVariables.filter(matches).map(name=>tag(name,undefined,true))}</div>}</>}{showVariants&&<><button className="seo-variable-group-heading" type="button">Форматы даты</button><div className="seo-system-tags">{seoDateGroupRoots.map(name=>tag(name,name))}</div></>}</div>{showVariants&&<div className="seo-date-tags">{variants.filter(matches).map(name=>tag(name))}</div>}</div>
   </aside>
   <aside className="content-settings-inline-host" aria-label="Панель настройки элемента"/>
  </div></div>
  <DemoTextFooter onAdd={()=>insertDemoText((activeAnswer.current===1?firstAnswerEditor:activeAnswer.current===2?secondAnswerEditor:contentEditor).current)} onClear={()=>(activeEditor.current??contentEditor.current)?.commands.clearContent()}/>
 </section>;
}
