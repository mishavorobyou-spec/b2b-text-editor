import React, {useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {Button, Drawer, Dropdown, Input, Modal, Popover, Segmented, Select, Switch, Tooltip} from 'antd';
import {AlignCenterOutlined, AlignLeftOutlined, AlignRightOutlined, DeleteOutlined, DownOutlined, EditOutlined, QuestionCircleOutlined, SearchOutlined, UpOutlined} from '@ant-design/icons';
import {Node, NodeViewWrapper, ReactNodeViewRenderer, type NodeViewProps} from '@tiptap/react';
import './content-elements.css';

export type ContentElementKind='button'|'attention'|'disclaimer'|'quote'|'definition';
type ButtonStyle='primary'|'secondary';
type ButtonTemplate={id:string;name:string;label:string;href:string;style:ButtonStyle;target:'same'|'new'};
type ButtonData={label:string;href:string;style:ButtonStyle;target:'same'|'new';templateId:string};
type ButtonFields=Pick<ButtonData,'label'|'href'|'style'|'target'>;
type ContentAttrs={kind:ContentElementKind;title:string;text:string;author:string;authorAvatarUrl:string;avatar:boolean;buttons:ButtonData[];buttonAlign:'left'|'center'|'right'}&ButtonData;
const templateKey='b2b-editor-button-templates';
const templateEvent='b2b-editor-button-templates-changed';
const defaultTemplate:ButtonTemplate={id:'default-primary-button',name:'Основная кнопка',label:'Кнопка',href:'/',style:'primary',target:'same'};
const kindActions:Record<ContentElementKind,string>={button:'кнопку',attention:'блок внимания',disclaimer:'дисклеймер',quote:'цитату',definition:'определение'};
const emptyButton:ButtonData={label:'',href:'',style:'primary',target:'same',templateId:''};
const defaults:ContentAttrs={kind:'button',title:'',text:'',author:'',authorAvatarUrl:'',avatar:false,buttons:[],buttonAlign:'left',...emptyButton};
// Local stand-in for the author's catalog supplied by the product backend.
const quoteAuthors=[{name:'Александр Дорский',avatarUrl:'/images/content-quote-author.png'}];

function readTemplates():ButtonTemplate[]{
 try{const value=JSON.parse(localStorage.getItem(templateKey)??'[]');const saved=Array.isArray(value)?value.filter((item):item is ButtonTemplate=>typeof item?.id==='string'&&typeof item?.name==='string'):[];return saved.some(item=>item.id===defaultTemplate.id)?saved:[defaultTemplate,...saved];}catch{return [defaultTemplate];}
}
function writeTemplates(templates:ButtonTemplate[]){
 try{localStorage.setItem(templateKey,JSON.stringify(templates));}catch{/* Шаблоны остаются доступны до перезагрузки вкладки. */}
 window.dispatchEvent(new Event(templateEvent));
}
function useTemplates(){
 const [templates,setTemplates]=useState(readTemplates);
 useEffect(()=>{const update=()=>setTemplates(readTemplates());window.addEventListener(templateEvent,update);window.addEventListener('storage',update);return()=>{window.removeEventListener(templateEvent,update);window.removeEventListener('storage',update);};},[]);
 return templates;
}
function safeHref(href:string){
 const value=href.trim();
 if(value.startsWith('/')&&!value.startsWith('//')||value.startsWith('#'))return value;
 try{const url=new URL(value);return ['http:','https:'].includes(url.protocol)?url.href:undefined;}catch{return undefined;}
}

function ContentElementView({node,editor,updateAttributes,deleteNode,selected}:NodeViewProps){
 const attrs=node.attrs as ContentAttrs;
 const quoteAvatarUrl=attrs.authorAvatarUrl||quoteAuthors.find(item=>item.name===attrs.author)?.avatarUrl;
 const settingsHost=editor.view.dom.closest('[data-content-settings-scope]')?.querySelector<HTMLElement>('.content-settings-inline-host');
 const inlineSettings=Boolean(settingsHost);
 const blogDirection=editor.view.dom.closest<HTMLElement>('[data-blog-writing-direction]')?.dataset.blogWritingDirection;
 const buttonAlignment=blogDirection&&attrs.buttonAlign==='center'
  ? (blogDirection==='rtl'?'right':'left')
  : attrs.buttonAlign;
 const alignmentHint=blogDirection
  ? 'Выберите левый или правый край для всех кнопок в строке.'
  : 'Положение всех кнопок в строке';
 const panelId=useRef(crypto.randomUUID());
 const [open,setOpen]=useState(false);
 const [draft,setDraft]=useState<ContentAttrs>(attrs);
 const [buttonIndex,setButtonIndex]=useState(0);
 const [chooseTemplate,setChooseTemplate]=useState(false);
 const [buttonMode,setButtonMode]=useState<'custom'|'template'>('custom');
 const [templateQuery,setTemplateQuery]=useState('');
 const [expandedTemplate,setExpandedTemplate]=useState('');
 const [editingTemplate,setEditingTemplate]=useState<ButtonTemplate|null>(null);
 const [alignOpen,setAlignOpen]=useState(false);
 const [hoveredButton,setHoveredButton]=useState<number>();
 const [focusedButton,setFocusedButton]=useState<number>();
 const templates=useTemplates();
 useEffect(()=>{
  const closeOther=(event:Event)=>{if((event as CustomEvent<string>).detail!==panelId.current)setOpen(false);};
  const close=()=>setOpen(false);
  window.addEventListener('content-settings-inline-open',closeOther);
  window.addEventListener('content-settings-inline-close',close);
  return()=>{window.removeEventListener('content-settings-inline-open',closeOther);window.removeEventListener('content-settings-inline-close',close);};
 },[]);
 useEffect(()=>{
  if(!inlineSettings||!open||attrs.kind!=='button'||chooseTemplate||editingTemplate)return;
  const current=buttonIndex===0?attrs:attrs.buttons[buttonIndex-1];
  if(!current)return;
  const next:ButtonData={label:draft.label,href:draft.href,style:draft.style,target:draft.target,templateId:draft.templateId};
  if(current.label===next.label&&current.href===next.href&&current.style===next.style&&current.target===next.target&&current.templateId===next.templateId)return;
  if(buttonIndex===0)updateAttributes(next);
  else updateAttributes({buttons:attrs.buttons.map((button,index)=>index===buttonIndex-1?next:button)});
 },[attrs,buttonIndex,chooseTemplate,draft,editingTemplate,inlineSettings,open,updateAttributes]);
 useEffect(()=>{
  if(open&&settingsHost?.closest('.seo-modules')){
   settingsHost.querySelector('header')?.scrollIntoView({block:'nearest',inline:'nearest'});
  }
 },[open,settingsHost]);
 const updateTextSettings=(changes:Partial<ContentAttrs>)=>{
  if(inlineSettings)updateAttributes(changes);
  else setDraft(current=>({...current,...changes}));
 };
 const textSettings=inlineSettings?attrs:draft;
 const set=<K extends keyof ContentAttrs>(key:K,value:ContentAttrs[K])=>setDraft(current=>({...current,[key]:value}));
 const start=(index=0)=>{const button=index===0?attrs:attrs.buttons[index-1];const template=templates.find(item=>item.id===button.templateId);if(inlineSettings)window.dispatchEvent(new CustomEvent('content-settings-inline-open',{detail:panelId.current}));setButtonIndex(index);setDraft({...attrs,...button,...(template?{label:template.label,href:template.href,style:template.style,target:template.target}:{})});setButtonMode(button.templateId?'template':'custom');setChooseTemplate(false);setEditingTemplate(null);setOpen(true);};
 const save=()=>{
  if(draft.kind==='button'&&!draft.templateId&&(!draft.label.trim()||!safeHref(draft.href)))return;
  if(draft.templateId&&!templates.some(item=>item.id===draft.templateId))return;
  if(draft.kind==='button'&&draft.templateId){
   const current=templates.find(item=>item.id===draft.templateId);
   if(current&&(draft.label!==current.label||draft.href!==current.href||draft.style!==current.style||draft.target!==current.target)){
    if(!draft.label.trim()||!safeHref(draft.href))return;
    writeTemplates(templates.map(item=>item.id===current.id?{...item,label:draft.label.trim(),href:draft.href.trim(),style:draft.style,target:draft.target}:item));
   }
  }
  if(draft.kind==='button'&&buttonIndex>0)updateAttributes({buttons:attrs.buttons.map((item,index)=>index===buttonIndex-1?{label:draft.label,href:draft.href,style:draft.style,target:draft.target,templateId:draft.templateId}:item)});
  else updateAttributes(draft);
  setOpen(false);
 };
 const removeTemplate=(item:ButtonTemplate)=>Modal.confirm({title:`Удалить шаблон «${item.name}»?`,content:'Отменить это действие будет невозможно. Связанные кнопки останутся в документе как пользовательские.',okText:'Удалить',okButtonProps:{danger:true},cancelText:'Отменить',onOk:()=>{
  const transaction=editor.state.tr;
  editor.state.doc.descendants((child,pos)=>{if(child.type.name!=='contentElement')return;const detach=(button:ButtonData)=>button.templateId===item.id?{...button,templateId:'',label:item.label,href:item.href,style:item.style,target:item.target}:button;const next={...child.attrs,...detach(child.attrs as ButtonData),buttons:(child.attrs.buttons as ButtonData[]).map(detach)};if(JSON.stringify(next)!==JSON.stringify(child.attrs))transaction.setNodeMarkup(pos,undefined,next);});
  if(transaction.docChanged)editor.view.dispatch(transaction);
  writeTemplates(readTemplates().filter(candidate=>candidate.id!==item.id));setDraft(current=>({...current,templateId:''}));
 }});
 const saveTemplate=()=>{
  const name=draft.label.trim();if(!name||!safeHref(draft.href))return;
  const item:ButtonTemplate={id:crypto.randomUUID(),name,label:draft.label.trim(),href:draft.href.trim(),style:draft.style,target:draft.target};
  writeTemplates([...readTemplates(),item]);setButtonMode('template');setChooseTemplate(false);
  if(buttonIndex===0)updateAttributes({...draft,templateId:item.id});
  else updateAttributes({buttons:attrs.buttons.map((button,index)=>index===buttonIndex-1?{label:item.label,href:item.href,style:item.style,target:item.target,templateId:item.id}:button)});
  setDraft(current=>({...current,templateId:item.id}));
 };
 const editTemplate=()=>{
  if(!editingTemplate?.name.trim()||!editingTemplate.label.trim()||!safeHref(editingTemplate.href))return;
  writeTemplates(templates.map(item=>item.id===editingTemplate.id?{...editingTemplate,name:editingTemplate.name.trim(),label:editingTemplate.label.trim(),href:editingTemplate.href.trim()}:item));
  if(draft.templateId===editingTemplate.id)setDraft(current=>({...current,label:editingTemplate.label,href:editingTemplate.href,style:editingTemplate.style,target:editingTemplate.target}));
  setEditingTemplate(null);
 };
 const choose=(item:ButtonTemplate,bound:boolean)=>{setDraft(current=>({...current,label:item.label,href:item.href,style:item.style,target:item.target,templateId:bound?item.id:''}));setButtonMode(bound?'template':'custom');setChooseTemplate(false);};
 const addButton=(mode:'custom'|'template')=>{if(attrs.buttons.length)return;const index=attrs.buttons.length+1;const next:ButtonData=mode==='custom'?{...emptyButton,label:'Кнопка',href:'/',style:'secondary'}:{...emptyButton};updateAttributes({buttons:[...attrs.buttons,next]});if(inlineSettings)window.dispatchEvent(new CustomEvent('content-settings-inline-open',{detail:panelId.current}));setButtonIndex(index);setDraft({...attrs,...next});setButtonMode(mode);setChooseTemplate(mode==='template');setEditingTemplate(null);setOpen(true);};
 const removeButton=(index:number)=>{
  if(index===0){if(!attrs.buttons.length){deleteNode();return;}const [first,...rest]=attrs.buttons;updateAttributes({...first,buttons:rest});}
  else updateAttributes({buttons:attrs.buttons.filter((_,position)=>position!==index-1)});
  setOpen(false);
 };
 const field=(label:string,value:string,onChange:(value:string)=>void,multiline=false)=><label className="content-field"><span>{label}</span>{multiline?<Input.TextArea value={value} onChange={event=>onChange(event.target.value)} rows={3} placeholder="Введите"/>:<Input value={value} onChange={event=>onChange(event.target.value)} placeholder="Введите"/>}</label>;
 const quoteSettings=<div className="content-quote-settings">
  <label className="content-field"><span>Цитата</span><Input.TextArea value={textSettings.text} onChange={event=>updateTextSettings({text:event.target.value})} rows={2} placeholder="Введите" aria-label="Цитата"/></label>
  <label className="content-field"><span>Автор цитаты</span><Select<string> value={textSettings.author||undefined} placeholder="Выберите" showSearch optionFilterProp="label" allowClear aria-label="Автор цитаты" options={[...quoteAuthors.map(item=>({value:item.name,label:item.name})),...(textSettings.author&&!quoteAuthors.some(item=>item.name===textSettings.author)?[{value:textSettings.author,label:textSettings.author}]:[])]} onChange={value=>updateTextSettings({author:value??'',authorAvatarUrl:quoteAuthors.find(item=>item.name===value)?.avatarUrl??''})}/></label>
  <div className="content-quote-avatar-toggle"><Switch size="small" checked={textSettings.avatar} onChange={value=>updateTextSettings({avatar:value})} aria-label="Использовать аватар автора"/><span>Использовать аватар автора</span><Tooltip title="Отображает аватар автора в цитате"><QuestionCircleOutlined aria-label="Об аватаре автора"/></Tooltip></div>
 </div>;
 const buttonFields=(value:ButtonFields,onChange:<K extends keyof ButtonFields>(key:K,next:ButtonFields[K])=>void)=><div className="content-button-fields">
  <label className="content-field"><span><b>*</b> Текст кнопки</span><Input showCount maxLength={255} value={value.label} onChange={event=>onChange('label',event.target.value)} placeholder="Введите название кнопки"/></label>
  <label className="content-field"><span>Стиль кнопки</span><Segmented<ButtonStyle> block value={value.style} onChange={next=>onChange('style',next)} options={[{label:'Главная',value:'primary'},{label:'Второстепенная',value:'secondary'}]}/></label>
  <label className="content-field"><span><b>*</b> Ссылка <Tooltip title="Укажите адрес страницы или якорь"><QuestionCircleOutlined/></Tooltip></span><Input value={value.href} onChange={event=>onChange('href',event.target.value)} placeholder="Введите ссылку"/>{value.href&&!safeHref(value.href)&&<small className="content-field-error">Введите адрес http(s), путь /… или якорь #…</small>}</label>
  <label className="content-field"><span>Открывать в</span><Segmented<'same'|'new'> block value={value.target} onChange={next=>onChange('target',next)} options={[{label:'Текущей вкладке',value:'same'},{label:'Новой вкладке',value:'new'}]}/></label>
 </div>;
 const templatePreview=(item:ButtonTemplate)=><div className="content-template-preview"><button type="button" className={`content-button content-button-${item.style}`}>{item.label}</button><div className="content-template-details"><p>Стиль: {item.style==='primary'?'Главная':'Второстепенная'}</p><p>Текст: {item.label}</p><p>Ссылка: <a href={safeHref(item.href)} target="_blank" rel="noopener noreferrer" onClick={event=>event.stopPropagation()}>{item.href}</a></p><p>Открывать в {item.target==='new'?'новой':'текущей'} вкладке</p></div></div>;
 const settingsBody=attrs.kind==='quote'?quoteSettings:attrs.kind==='button'?<>
  <Segmented<'custom'|'template'> block value={buttonMode} onChange={value=>{setButtonMode(value);setEditingTemplate(null);if(value==='custom'){set('templateId','');setChooseTemplate(false);}else setChooseTemplate(true);}} options={[{label:'Пользовательская',value:'custom'},{label:'Шаблон',value:'template'}]}/>
  {buttonMode==='custom'&&<><Button block disabled={!draft.label.trim()||!safeHref(draft.href)} onClick={saveTemplate}>Сохранить настройки как шаблон</Button>{buttonFields(draft,(key,value)=>setDraft(current=>({...current,[key]:value})))}</>}
  {buttonMode==='template'&&editingTemplate&&<div className="content-template-edit"><Button type="link" onClick={()=>setEditingTemplate(null)}>← К шаблонам</Button><label className="content-field"><span>Название шаблона</span><Input value={editingTemplate.name} onChange={event=>setEditingTemplate(current=>current&&({...current,name:event.target.value}))}/></label>{buttonFields(editingTemplate,(key,value)=>setEditingTemplate(current=>current&&({...current,[key]:value})))}<Button type="primary" onClick={editTemplate} disabled={!editingTemplate.name.trim()||!editingTemplate.label.trim()||!safeHref(editingTemplate.href)}>Сохранить шаблон</Button></div>}
  {buttonMode==='template'&&!editingTemplate&&chooseTemplate&&<div className="content-template-library"><Input placeholder="Поиск" prefix={<SearchOutlined/>} value={templateQuery} onChange={event=>setTemplateQuery(event.target.value)} allowClear/>{templates.filter(item=>`${item.name} ${item.label}`.toLocaleLowerCase().includes(templateQuery.toLocaleLowerCase())).map(item=><div className="content-template-entry" key={item.id}><div className="content-template-entry-head"><button type="button" className="content-template-entry-toggle" onClick={()=>setExpandedTemplate(current=>current===item.id?'':item.id)}>{expandedTemplate===item.id?<UpOutlined/>:<DownOutlined/>}<span>{item.name}</span></button><Tooltip title="Редактировать шаблон"><button type="button" aria-label={`Редактировать шаблон ${item.name}`} onClick={()=>setEditingTemplate({...item})}><EditOutlined/></button></Tooltip>{item.id!==defaultTemplate.id&&<Tooltip title="Удалить шаблон"><button type="button" aria-label={`Удалить шаблон ${item.name}`} onClick={()=>removeTemplate(item)}><DeleteOutlined/></button></Tooltip>}</div>{expandedTemplate===item.id&&<div className="content-template-entry-body">{templatePreview(item)}<div className="content-template-entry-actions"><Button onClick={()=>choose(item,false)}>Вставить как копию</Button><Button onClick={()=>choose(item,true)}>Вставить шаблон</Button></div></div>}</div>)}</div>}
  {buttonMode==='template'&&!editingTemplate&&!chooseTemplate&&draft.templateId&&(()=>{const item=templates.find(template=>template.id===draft.templateId);return item&&<div className="content-template-selected"><div className="content-template-selected-head"><strong>{item.name}</strong><button type="button" aria-label={`Редактировать шаблон ${item.name}`} onClick={()=>setEditingTemplate({...item})}><EditOutlined/></button></div>{templatePreview(item)}<div className="content-template-entry-actions"><Button onClick={()=>setChooseTemplate(true)}>Сменить шаблон</Button><Button onClick={()=>{set('templateId','');setButtonMode('custom');}}>Отвязать шаблон</Button></div></div>;})()}
 </>:<>
  {attrs.kind==='attention'&&field('Заголовок',textSettings.title,title=>updateTextSettings({title}))}
  {attrs.kind==='definition'&&field('Определение',textSettings.title,title=>updateTextSettings({title}))}
  {field(attrs.kind==='definition'?'Текст определения':'Текст',textSettings.text,text=>updateTextSettings({text}),true)}
 </>;
 const active=selected||open;
 return <NodeViewWrapper className={`content-element content-element-${attrs.kind}${active?' is-active':''}`} data-type="content-element" contentEditable={false}>
  {attrs.kind==='button'?<div className="content-button-slot" onMouseLeave={()=>setHoveredButton(undefined)} onMouseOver={event=>{
   const target=event.target as Element;
   const card=target.closest<HTMLElement>('[data-button-index]');
   setHoveredButton(card?Number(card.dataset.buttonIndex):target.closest('.content-add-button,.content-slot-actions')?undefined:0);
  }} onClick={event=>{if(event.target===event.currentTarget)start();}}>
   <div className="content-button-items" data-align={buttonAlignment} onClick={event=>{if(event.target===event.currentTarget)start();}}>{([attrs,...attrs.buttons] as ButtonData[]).map((button,index)=>{const template=templates.find(item=>item.id===button.templateId);const live=template?{...button,...template}:button;return <Popover key={index} open={Boolean(live.label)&&(hoveredButton===index||focusedButton===index||open&&buttonIndex===index)} trigger={[]} placement="topLeft" arrow={false} align={{offset:[0,-2]}} autoAdjustOverflow={false} zIndex={25} overlayClassName="content-button-mode-overlay"
    content={<span className={`content-button-mode${template?' is-template':''}`}><img src={template?'/icons/content-template-tag.svg':'/icons/content-custom-tag.svg'} alt=""/>{template?'Шаблон':'Пользовательская'}</span>}>
   <div className={`content-button-item${template?' is-template':''}${open&&buttonIndex===index?' is-current':''}`} data-button-index={index} onFocus={()=>setFocusedButton(index)} onBlur={()=>setFocusedButton(undefined)} onClick={event=>{if(!(event.target as Element).closest('button'))start(index);}}>
    <button type="button" className={live.label?`content-button content-button-${live.style}`:'content-button-empty'} onClick={()=>start(index)}>{live.label||'Добавить кнопку'}</button>
    <Tooltip title="Удалить кнопку"><button type="button" className="content-button-remove" aria-label={`Удалить кнопку ${index+1}`} onClick={()=>removeButton(index)}><img src="/icons/content-slot-delete.svg" alt=""/></button></Tooltip>
   </div></Popover>;})}
   {!attrs.buttons.length&&(blogDirection
    ? <Button className="content-add-button" icon={<img src="/icons/content-slot-plus.svg" alt=""/>} onClick={()=>addButton('custom')}>Добавить кнопку</Button>
    : <Dropdown trigger={['click']} menu={{items:[{key:'custom',label:'Пользовательская',icon:<img src="/icons/content-custom-button.svg" alt=""/>},{key:'template',label:'Шаблон',icon:<img src="/icons/content-template-button.svg" alt=""/>}],onClick:({key})=>addButton(key as 'custom'|'template')}}><Button className="content-add-button" icon={<img src="/icons/content-slot-plus.svg" alt=""/>}>Добавить кнопку</Button></Dropdown>)}</div>
   <div className="content-slot-actions"><img className="content-slot-divider" src="/icons/content-slot-divider.svg" alt=""/><Popover trigger="click" open={alignOpen} onOpenChange={setAlignOpen} placement="bottomRight" content={<div className="content-alignment-menu"><strong>Настройка выравнивания <Tooltip title={alignmentHint}><QuestionCircleOutlined tabIndex={0} aria-label="Правила выравнивания"/></Tooltip></strong>{([{key:'left',label:'Выравнивание по левому краю',icon:<AlignLeftOutlined/>},{key:'center',label:'Выравнивание по центру',icon:<AlignCenterOutlined/>},{key:'right',label:'Выравнивание по правому краю',icon:<AlignRightOutlined/>}] as const).filter(item=>!blogDirection||item.key!=='center').map(item=><button type="button" className={buttonAlignment===item.key?'is-selected':''} key={item.key} onClick={()=>{updateAttributes({buttonAlign:item.key});setAlignOpen(false);}}>{item.icon}<span>{item.label}</span></button>)}</div>}><Tooltip title="Настройка выравнивания"><button type="button" aria-label="Настройка выравнивания"><img src="/icons/content-slot-settings.svg" alt=""/></button></Tooltip></Popover><Tooltip title="Удалить блок кнопок"><button type="button" aria-label="Удалить блок кнопок" onClick={()=>deleteNode()}><img src="/icons/content-slot-delete.svg" alt=""/></button></Tooltip></div>
  </div>:<div className="content-text-slot">
   <div className="content-text-preview" role="button" tabIndex={0} aria-label={`Настроить ${kindActions[attrs.kind]}`} onClick={()=>start()} onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();start();}}}>
    {attrs.kind==='attention'&&<><strong className={attrs.title?'':'is-placeholder'}>{attrs.title||'Введите заголовок'}</strong><span className={attrs.text?'':'is-placeholder'}>{attrs.text||'Введите текст'}</span></>}
    {attrs.kind==='disclaimer'&&<span className={attrs.text?'':'is-placeholder'}>{attrs.text||'Введите текст'}</span>}
    {attrs.kind==='quote'&&<><img className="content-quote-mark" src="/icons/content-quote-mark.svg" alt=""/>{attrs.avatar&&attrs.author&&quoteAvatarUrl?<img className="content-quote-avatar" src={quoteAvatarUrl} alt={`Аватар: ${attrs.author}`}/>:null}<span className="content-quote-body"><span className={attrs.text?'':'is-placeholder'}>{attrs.text||'Введите цитату'}</span><span className={`content-quote-author${attrs.author?'':' is-placeholder'}`}>{attrs.author||'Выберите автора'}</span></span></>}
    {attrs.kind==='definition'&&<><img className="content-definition-info" src="/icons/content-definition-info.svg" alt=""/><span><strong className={attrs.title?'':'is-placeholder'}>{attrs.title||'Введите определение'}</strong><span className={attrs.title&&attrs.text?'':'is-placeholder'}> — {attrs.text||'введите текст определения'}</span></span></>}
   </div>
   <Tooltip title="Удалить"><button type="button" className="content-text-delete" aria-label={`Удалить ${kindActions[attrs.kind]}`} onClick={()=>deleteNode()}><img src="/icons/content-slot-delete.svg" alt=""/></button></Tooltip>
  </div>}
  {inlineSettings&&settingsHost?open&&createPortal(<section className="content-settings-inline-panel" aria-label={attrs.kind==='button'?'Настройки кнопки':'Настройки текстового блока'} onMouseDown={event=>event.stopPropagation()}>
   <header><strong>{attrs.kind==='button'?'Настройки кнопки':'Настройки текстового блока'}</strong><button type="button" aria-label="Закрыть настройки" onClick={()=>setOpen(false)}><img src="/icons/blog-settings-close.svg" alt=""/></button></header>
   <div className="content-settings-inline-body">{settingsBody}</div>
  </section>,settingsHost):<Drawer title={attrs.kind==='button'?'Настройки кнопки':'Настройки текстового блока'} open={open} width="min(400px,100vw)" onClose={()=>setOpen(false)} className={`content-settings${attrs.kind==='button'?' content-settings-button':''}${attrs.kind==='quote'?' content-settings-quote':''}`} footer={<div className="content-settings-footer"><Button onClick={()=>setOpen(false)}>Отменить</Button><Button type="primary" onClick={save} disabled={draft.kind==='button'&&(chooseTemplate||!!editingTemplate||!draft.label.trim()||!safeHref(draft.href))}>Сохранить</Button></div>}>{settingsBody}</Drawer>}
 </NodeViewWrapper>;
}

export const ContentElement=Node.create({
 name:'contentElement',group:'block',atom:true,selectable:true,draggable:true,
 renderText({node}){const attrs=node.attrs as ContentAttrs;return attrs.kind==='button'?[attrs.label,...attrs.buttons.map(button=>button.label)].filter(Boolean).join(' '):attrs.kind==='attention'?[attrs.title,attrs.text].filter(Boolean).join(' — '):attrs.kind==='quote'?[attrs.text,attrs.author].filter(Boolean).join(' — '):attrs.kind==='definition'?[attrs.title,attrs.text].filter(Boolean).join(' — '):attrs.text;},
 addAttributes(){return Object.fromEntries(Object.entries(defaults).map(([key,value])=>[key,{default:value,parseHTML:(element:HTMLElement)=>{const raw=element.getAttribute(`data-${key}`);if(key==='buttons'){try{return JSON.parse(raw??'[]');}catch{return [];}}return typeof value==='boolean'?raw==='true':raw??value;},renderHTML:(attributes:Record<string,unknown>)=>({[`data-${key}`]:key==='buttons'?JSON.stringify(attributes[key]??[]):String(attributes[key]??value)})}]));},
 parseHTML(){return [{tag:'div[data-content-element]'}];},
 renderHTML({HTMLAttributes}){return ['div',{...HTMLAttributes,'data-content-element':''}];},
 addNodeView(){return ReactNodeViewRenderer(ContentElementView);},
});

export function contentElementNode(kind:ContentElementKind,buttonAlign:ContentAttrs['buttonAlign']='left'){return {type:'contentElement',attrs:{...defaults,kind,...(kind==='button'?{label:defaultTemplate.label,href:defaultTemplate.href,style:defaultTemplate.style,target:defaultTemplate.target,templateId:defaultTemplate.id,buttonAlign}:{})}};}
