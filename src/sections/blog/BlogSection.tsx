import {useEffect,useRef,useState} from 'react';
import type {Editor as TiptapEditor} from '@tiptap/react';
import {Button, Collapse, DatePicker, Input, Select, Switch, Tag} from 'antd';
import {CaretDownFilled, CaretRightOutlined, DeleteOutlined, EditOutlined, EnvironmentOutlined, ExclamationCircleOutlined, GlobalOutlined, PlusOutlined, SearchOutlined} from '@ant-design/icons';
import {TextEditor} from '../../Editor';
import {insertDemoText} from '../../demoText';
import {DemoTextFooter} from '../../DemoTextFooter';
import type {ToolOrderItem} from '../../ToolPanels';
import './blog-section.css';

type Language={code:string;name:string;direction?:'rtl'};
const initialLanguages:Language[]=[{code:'en',name:'Английский'},{code:'al',name:'Албанский'},{code:'az',name:'Азербайджанский'},{code:'da',name:'Датский'},{code:'de',name:'Немецкий'},{code:'el',name:'Греческий'},{code:'ru',name:'Русский'}];
const availableLanguages:Language[]=[...initialLanguages,{code:'es',name:'Испанский'},{code:'fr',name:'Французский'},{code:'ar',name:'Арабский',direction:'rtl'}];
const blogTools:ToolOrderItem[]=['textType','builtin-format','bold','builtin-paragraph','list','builtin-insert','link','table','image','content','builtin-edit','undo','redo'];
const initialTitle='Леброн будет играть за «Филадельфию» и не жить в Филадельфии. И он не первый такой';
const initialText='';

export function BlogSection({visible=true}:{visible?:boolean}){
 const [languages,setLanguages]=useState(initialLanguages);
 const [active,setActive]=useState('en');
 const [query,setQuery]=useState('');
 const [showAdd,setShowAdd]=useState(false);
 const [titles,setTitles]=useState<Record<string,string>>({en:initialTitle});
 const [bodies,setBodies]=useState<Record<string,string>>({en:initialText});
 const [faqEnabled,setFaqEnabled]=useState(false);
 const [activeTab,setActiveTab]=useState<'settings'|'versions'>('versions');
 const editorRefs=useRef<Record<string,{current:TiptapEditor|null}>>({});
 const editorRefFor=(code:string)=>editorRefs.current[code]??(editorRefs.current[code]={current:null});
 useEffect(()=>{window.dispatchEvent(new Event('content-settings-inline-close'));},[active,visible]);
 const selected=languages.find(language=>language.code===active)??languages[0];
 const addLanguage=(code:string)=>{const language=availableLanguages.find(item=>item.code===code);if(!language)return;setLanguages(current=>current.some(item=>item.code===code)?current:[...current,language]);setActive(code);setShowAdd(false);};
 return <section className="blog-section" data-content-settings-scope aria-label="Блог">
  <h1>Создать статью</h1>
  <div className="blog-columns">
   <aside className="blog-languages" aria-label="Языковые версии"><div className="blog-language-tabs"><button type="button" className={activeTab==='settings'?'is-active':''} onClick={()=>setActiveTab('settings')}>Настройки</button><button type="button" className={activeTab==='versions'?'is-active':''} onClick={()=>setActiveTab('versions')}>Языковые версии</button></div>
    {activeTab==='versions'?<div className="blog-language-body"><div className="blog-language-heading"><strong>Список языковых версий</strong><Button icon={<PlusOutlined/>} aria-label="Добавить языковую версию" onClick={()=>setShowAdd(current=>!current)}/></div>{showAdd&&<Select autoFocus placeholder="Выберите язык" aria-label="Новая языковая версия" onChange={addLanguage} options={availableLanguages.filter(item=>!languages.some(existing=>existing.code===item.code)).map(item=>({value:item.code,label:`${item.code} – ${item.name}`}))}/>}<Input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Поиск" suffix={<SearchOutlined/>} aria-label="Поиск языка"/><div className="blog-language-list">{languages.filter(item=>`${item.code} ${item.name}`.toLowerCase().includes(query.toLowerCase())).map(item=><div className={`blog-language-row${active===item.code?' is-active':''}`} key={item.code}><button type="button" onClick={()=>setActive(item.code)}>{item.code} – {item.name}</button><span className="blog-language-flags"><EnvironmentOutlined/><ExclamationCircleOutlined/></span><button type="button" className="blog-language-action" aria-label={`Редактировать ${item.name}`} onClick={()=>setActive(item.code)}><EditOutlined/></button><button type="button" className="blog-language-action" aria-label={`Удалить ${item.name}`} disabled={item.code==='en'} onClick={()=>{setLanguages(current=>current.filter(language=>language.code!==item.code));if(active===item.code)setActive('en');}}><DeleteOutlined/></button></div>)}</div></div>:<div className="blog-settings-placeholder"><strong>Настройки статьи</strong><p>Параметры публикации доступны справа, под текстом статьи.</p></div>}
   </aside>
   <div className="blog-main"><div className="blog-version-header"><strong>{selected.code} – {selected.name}</strong><Tag>Регион: Все регионы</Tag><span className="blog-version-status"><i/>Обработка</span><Tag color="warning">Черновик</Tag><Button disabled>Опубликовать версию</Button></div>
    <div className="blog-main-content"><Input aria-label="Заголовок статьи" value={titles[active]??''} placeholder="Заголовок статьи" onChange={event=>setTitles(current=>({...current,[active]:event.target.value}))}/>
     {languages.map(language=><div className="blog-editor" data-blog-writing-direction={language.direction??'ltr'} key={language.code} hidden={active!==language.code}><TextEditor value={bodies[language.code]??''} onChange={value=>setBodies(current=>({...current,[language.code]:value}))} layout="One" density="High" tools="Full" section="blog" customMode toolOrder={blogTools} placeholder="Введите текст статьи" editorRef={editorRefFor(language.code)}/></div>)}
     <div className="blog-counter">{(bodies[active]??'').length} / 40</div>
     <div className="blog-faq-toggle"><button type="button" onClick={()=>setFaqEnabled(current=>!current)} aria-expanded={faqEnabled}>{faqEnabled?<CaretDownFilled/>:<CaretRightOutlined/>}<span>Секция FAQ</span></button><Switch size="small" checked={faqEnabled} onChange={setFaqEnabled} aria-label="Секция FAQ"/></div>{faqEnabled&&<div className="blog-faq-content"><label>Вопрос<Input placeholder="Введите"/></label><label>Ответ<Input.TextArea placeholder="Введите" rows={3}/></label></div>}
     <div className="blog-settings">
      <Collapse className="blog-setting-card" expandIcon={({isActive})=>isActive?<CaretDownFilled/>:<CaretRightOutlined/>} defaultActiveKey={['publication']} items={[{key:'publication',label:'Настройки публикации',children:<div className="blog-publication-fields"><label>Начало публикации<DatePicker showTime format="DD.MM.YYYY, HH:mm" placeholder="Введите" aria-label="Начало публикации"/></label><label>Конец публикации<DatePicker showTime format="DD.MM.YYYY, HH:mm" placeholder="Введите" aria-label="Конец публикации"/></label></div>}]}/>
      <Collapse className="blog-setting-card" expandIcon={({isActive})=>isActive?<CaretDownFilled/>:<CaretRightOutlined/>} defaultActiveKey={['event']} items={[{key:'event',label:'Настройки главного события',children:<div className="blog-publication-fields"><label><span className="blog-field-label"><span className="blog-required">*</span>Начало главного события</span><DatePicker showTime format="DD.MM.YYYY, HH:mm" placeholder="Введите" aria-label="Начало главного события"/></label><label><span className="blog-field-label"><span className="blog-required">*</span>Конец главного события</span><DatePicker showTime format="DD.MM.YYYY, HH:mm" placeholder="Введите" aria-label="Конец главного события"/></label></div>}]}/>
     </div>
    </div>
   </div>
   <aside className="content-settings-inline-host" aria-label="Панель настройки элемента"/>
  </div>
  <DemoTextFooter onAdd={()=>insertDemoText(editorRefs.current[active]?.current)} onClear={()=>editorRefs.current[active]?.current?.commands.clearContent()} clearDisabled={!bodies[active]}/>
 </section>;
}
