import React, {useState} from 'react';
import {Button, Input, Modal, Popover, Segmented} from 'antd';
import './link-flow-showcase.css';

type FlowKind='url'|'anchorLink'|'anchor';
type LinkMode='url'|'anchor';
type Example={id:string;step:string;title:string;description:string;kind:'link'|'anchor'|'editor'|'confirm';mode?:LinkMode;url?:string;label?:string;field?:string;error?:'domain'|'emptyText'|'hash';list?:boolean;editing?:boolean;selection?:boolean;applied?:boolean;move?:boolean};

const flows:Record<FlowKind,{title:string;intro:string;examples:Example[]}>= {
 url:{title:'URL-ссылка',intro:'Выбрать тип → найти сохранённую ссылку или создать новую → применить к тексту → изменить запись.',examples:[
  {id:'url-type',step:'01',title:'Выбор типа ссылки',description:'Текст выделен. Открываем «Ссылка» и выбираем URL.',kind:'link',mode:'url',selection:true},
  {id:'url-list',step:'02',title:'Выбор из списка',description:'При вводе показываются сохранённые ссылки. У строки есть действия изменения и удаления.',kind:'link',mode:'url',url:'https://google.com',list:true,selection:true},
  {id:'url-create',step:'03',title:'Создание новой ссылки',description:'Для нового адреса обязательно указать текст ссылки.',kind:'link',mode:'url',url:'https://google.com',label:'партнер',selection:true},
  {id:'url-applied',step:'04',title:'Ссылка применена',description:'Выделенный фрагмент получает URL-ссылку.',kind:'editor',applied:true},
  {id:'url-edit',step:'05',title:'Редактирование',description:'Из списка открывается форма изменения адреса и текста.',kind:'link',mode:'url',url:'https://google.com',label:'партнер',editing:true},
  {id:'url-error',step:'06',title:'Ошибки заполнения',description:'Адрес не относится к текущему домену; текст ссылки обязателен.',kind:'link',mode:'url',url:'https://yahoo.com',error:'domain',editing:false},
 ]},
 anchorLink:{title:'Якорная ссылка',intro:'Выбрать существующий якорь → применить к тексту → при необходимости изменить его название.',examples:[
  {id:'anchor-link-type',step:'01',title:'Выбор типа ссылки',description:'В форме ссылки переключаемся на «Якорная ссылка».',kind:'link',mode:'anchor',selection:true},
  {id:'anchor-link-list',step:'02',title:'Выбор якоря',description:'Поиск показывает уже созданные якоря. Выбор исключает повторное создание.',kind:'link',mode:'anchor',url:'#Описание1',list:true,selection:true},
  {id:'anchor-link-applied',step:'03',title:'Ссылка применена',description:'Текст ведёт к выбранному якорю в документе.',kind:'editor',applied:true},
  {id:'anchor-link-edit',step:'04',title:'Редактирование ссылки',description:'Название и значение ссылки можно проверить и изменить.',kind:'link',mode:'anchor',url:'#Описание1',label:'партнер',editing:true},
  {id:'anchor-link-error',step:'05',title:'Ошибка формата',description:'При ручном вводе адрес якоря должен начинаться с #.',kind:'link',mode:'anchor',url:'Описание 1',error:'hash'},
 ]},
 anchor:{title:'Якорь',intro:'Назвать якорь → вставить в точку курсора → переместить или переименовать.',examples:[
  {id:'anchor-create',step:'01',title:'Добавление якоря',description:'Курсор стоит в нужном месте. Вводим название или выбираем сохранённый якорь.',kind:'anchor',field:'Описание 1',list:true},
  {id:'anchor-inserted',step:'02',title:'Якорь добавлен',description:'В тексте появляется отдельная метка. Ссылка на неё использует формат #Описание1.',kind:'editor'},
  {id:'anchor-move',step:'03',title:'Перенос якоря',description:'Уже созданную метку можно переместить в другое место документа.',kind:'editor',move:true},
  {id:'anchor-edit',step:'04',title:'Редактирование якоря',description:'Из списка или метки открываем изменение названия.',kind:'anchor',field:'Описание 5',editing:true},
  {id:'anchor-delete',step:'05',title:'Удаление',description:'Перед удалением подтверждаем действие: существующие переходы перестанут работать.',kind:'confirm'},
 ]}
};

function Field({label,value='',placeholder,error,multiline=false,onChange}:{label:string;value?:string;placeholder?:string;error?:string;multiline?:boolean;onChange?:(value:string)=>void}){
 return <label className="link-flow-field"><span><b>*</b> {label}</span>{multiline?<Input.TextArea rows={2} value={value} placeholder={placeholder} status={error?'error':undefined} readOnly={!onChange} onChange={event=>onChange?.(event.target.value)}/>:<Input value={value} placeholder={placeholder} status={error?'error':undefined} readOnly={!onChange} onChange={event=>onChange?.(event.target.value)}/ >}{error&&<em role="alert">{error}</em>}</label>;
}

function SavedList({anchors=false}:{anchors?:boolean}){
 return <div className={`link-flow-saved-list${anchors?' has-anchors':''}`} aria-label="Сохранённые записи">{(anchors?['Описание 1','Описание 2','Описание 3']:['https://google.com','https://example.com']).map((name,index)=><div key={name} className={index===0?'is-highlighted':''}>{anchors&&<img className="link-flow-option-anchor" src="/icons/link-flow-anchor-option.svg" alt=""/>}<span>{name}</span>{index===0&&<><img src="/icons/link-edit.svg" alt="Редактировать"/><img src="/icons/link-delete.svg" alt="Удалить"/></>}</div>)}</div>;
}

function DemoAnchorTag({label,onRename,onDelete,onDragStart,onDragEnd}:{label:string;onRename:(value:string)=>void;onDelete:()=>void;onDragStart:(event:React.DragEvent<HTMLSpanElement>)=>void;onDragEnd:()=>void}){
 const [editOpen,setEditOpen]=useState(false);
 const [draft,setDraft]=useState(label);
 const save=()=>{if(!draft.trim())return;onRename(draft.trim());setEditOpen(false);};
 return <Popover open={editOpen} trigger={[]} placement="bottomLeft" onOpenChange={setEditOpen} overlayClassName="editor-popover" content={<div className="link-flow-anchor-edit"><h4>Редактирование якоря</h4><Field label="Название" value={draft} onChange={setDraft}/><div className="link-flow-actions"><Button onClick={()=>setEditOpen(false)}>Отменить</Button><Button type="primary" disabled={!draft.trim()} onClick={save}>Сохранить</Button></div></div>}><span className="link-flow-anchor-tag" data-anchor-tag="true"><span className="link-flow-anchor-handle" draggable onDragStart={onDragStart} onDragEnd={onDragEnd} aria-label="Переместить якорь" title="Переместить якорь"><img src="/icons/link-flow-holder.svg" alt="" draggable={false}/></span><img src="/icons/link-flow-anchor.svg" alt="" draggable={false}/><span className="link-flow-anchor-name">#{label}</span><button type="button" title="Редактировать якорь" aria-label="Редактировать якорь" onClick={()=>{setDraft(label);setEditOpen(true);}}><img src="/icons/link-flow-edit.svg" alt=""/></button><button type="button" title="Удалить якорь" aria-label="Удалить якорь" onClick={onDelete}><img src="/icons/link-flow-delete.svg" alt=""/></button></span></Popover>;
}

function EditorExample({example}:{example:Example}){
 const hasAnchor=example.id!=='url-applied';
 const hasLink=example.id==='url-applied'||example.id==='anchor-link-applied';
 const [anchorLabel,setAnchorLabel]=useState('Описание 1');
 const [anchorVisible,setAnchorVisible]=useState(true);
 const [anchorPlace,setAnchorPlace]=useState<'first'|'second'>('first');
 const [dragging,setDragging]=useState(false);
 const [dropPlace,setDropPlace]=useState<'first'|'second'|null>(null);
 const startDrag=(event:React.DragEvent<HTMLSpanElement>)=>{event.dataTransfer.effectAllowed='move';event.dataTransfer.setData('text/plain','link-flow-anchor');setDragging(true);};
 const endDrag=()=>{setDragging(false);setDropPlace(null);};
 const drop=(event:React.DragEvent<HTMLParagraphElement>,place:'first'|'second')=>{if(!event.dataTransfer.types.includes('text/plain'))return;event.preventDefault();setAnchorPlace(place);endDrag();};
 const confirmDelete=()=>Modal.confirm({title:'Удалить якорь?',content:'Существующие переходы на этот якорь останутся в тексте, но перестанут работать.',icon:null,width:400,centered:true,className:'link-delete-modal',okText:'Удалить',cancelText:'Отменить',okButtonProps:{danger:true},onOk:()=>setAnchorVisible(false)});
 const tag=anchorVisible&&<DemoAnchorTag label={anchorLabel} onRename={setAnchorLabel} onDelete={confirmDelete} onDragStart={startDrag} onDragEnd={endDrag}/>;
 const lineProps=(place:'first'|'second')=>({onDragOver:(event:React.DragEvent<HTMLParagraphElement>)=>{if(!dragging)return;event.preventDefault();setDropPlace(place);},onDragLeave:()=>setDropPlace(current=>current===place?null:current),onDrop:(event:React.DragEvent<HTMLParagraphElement>)=>drop(event,place),className:`link-flow-editor-line${dropPlace===place?' is-drop-target':''}`});
 return <div className="link-flow-editor-sample"><div className="link-flow-editor-toolbar"><img src="/icons/toolbar-hover-IconLinkOutlined.svg" alt=""/><img src="/icons/link-flow-anchor.svg" alt=""/><span>Текстовый редактор</span></div><p {...lineProps('first')}>Зарегистрируйся на сайте компании {hasLink?<a href="#link-flow-target" onClick={event=>event.preventDefault()}>партнер</a>:'партнер'} и получи бонус на первое пополнение. {hasAnchor&&anchorPlace==='first'&&tag}</p>{example.move&&<p {...lineProps('second')}>Ознакомьтесь с условиями. {anchorPlace==='second'&&tag}</p>}{example.move&&<span className="link-flow-drag-help">Перетащите якорь за ручку между строками.</span>}</div>;
}

function ExamplePanel({example}:{example:Example}){
 const [editing,setEditing]=useState(Boolean(example.editing));
 if(example.kind==='editor')return <EditorExample example={example}/>;
 if(example.kind==='confirm')return <div className="link-flow-popover"><h4>Удалить якорь?</h4><p className="link-flow-confirm-copy">Существующие переходы на этот якорь останутся в тексте, но перестанут работать.</p><div className="link-flow-actions"><Button>Отменить</Button><Button danger type="primary">Удалить</Button></div></div>;
 if(example.kind==='anchor')return <div className="link-flow-popover"><h4>{editing?<button type="button" className="link-flow-back" onClick={()=>setEditing(false)} aria-label="Назад к добавлению якоря"><img src="/icons/link-flow-back.svg" alt=""/><span>Редактирование якоря</span></button>:'Якорь'}</h4><div className="link-flow-combobox"><Field label="Название" value={example.field} placeholder="Введите"/>{example.list&&<SavedList anchors/>}</div><div className="link-flow-actions"><Button>Отменить</Button><Button type="primary">{editing?'Сохранить':'Добавить'}</Button></div></div>;
 const isAnchor=example.mode==='anchor';
 const error=example.error;
 const showLabel=editing||Boolean(example.url&&!example.list&&!isAnchor);
 return <div className="link-flow-popover"><h4>{editing?<button type="button" className="link-flow-back" onClick={()=>setEditing(false)} aria-label="Назад к добавлению ссылки"><img src="/icons/link-flow-back.svg" alt=""/><span>{isAnchor?'Редактирование якорной ссылки':'Редактирование url ссылки'}</span></button>:'Добавить ссылку'}</h4>{!editing&&<Segmented block options={[{label:'URL ссылка',value:'url'},{label:'Якорная ссылка',value:'anchor'}]} value={example.mode??'url'}/>}<div className="link-flow-combobox"><Field label="Ссылка" value={example.url} placeholder={isAnchor?'Введите ссылку-якорь':'Введите URL ссылку'} error={error==='domain'?'Ссылка не относится к текущему домену.':error==='hash'?'Добавьте # символ. Например: #name':undefined}/>{example.list&&<SavedList anchors={isAnchor}/>}</div>{showLabel&&<Field label="Текст ссылки" value={example.label} placeholder="Введите" multiline error={error==='domain'?'Необходимо заполнить текст ссылки':undefined}/>}<div className="link-flow-actions"><Button>Отменить</Button><Button type="primary" disabled={Boolean(error)||(!example.url&&!editing)}>{editing?'Сохранить':'Добавить'}</Button></div></div>;
}

export function LinkFlowShowcase({onClose}:{onClose:()=>void}){
 const params=new URLSearchParams(window.location.search);
 const requested=params.get('scenario');
 const capture=params.get('capture')==='figma';
 const [active,setActive]=useState<FlowKind>(requested==='anchorLink'||requested==='anchor'?requested:'url');
 const flow=flows[active];
 return <section className={`link-flow-wrap${capture?' link-flow-capture':''}`} aria-label="Сценарии ссылок и якорей"><header className="link-flow-header"><div><span className="link-flow-eyebrow">Сценарии редактора</span><h1>{capture?flow.title:'Ссылки и якоря'}</h1><p>Создание, применение, редактирование и ошибки по шагам.</p></div>{!capture&&<Button onClick={onClose}>Вернуться в редактор</Button>}</header>{!capture&&<div className="link-flow-tabs" role="tablist" aria-label="Тип сценария">{(Object.keys(flows) as FlowKind[]).map(kind=><button key={kind} type="button" role="tab" aria-selected={active===kind} onClick={()=>setActive(kind)}>{flows[kind].title}</button>)}</div>}<p className="link-flow-intro">{flow.intro}</p><div className="link-flow-scroll" tabIndex={0} aria-label={`Шаги сценария: ${flow.title}`}><div className="link-flow-steps">{flow.examples.map((example,index)=><React.Fragment key={example.id}><article className="link-flow-step"><div className="link-flow-step-heading"><span>{example.step}</span><div><h2>{example.title}</h2><p>{example.description}</p></div></div><ExamplePanel example={example}/></article>{index<flow.examples.length-1&&<span className="link-flow-arrow" aria-hidden="true">→</span>}</React.Fragment>)}</div></div>{!capture&&<div className="link-flow-note">Это отдельный экран состояний. Поля и кнопки внутри карточек показывают состояние интерфейса из макета; рабочие инструменты доступны на основном экране редактора.</div>}</section>;
}
