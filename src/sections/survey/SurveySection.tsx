import {useRef,useState} from 'react';
import type {Editor as TiptapEditor} from '@tiptap/react';
import {CheckOutlined, DeleteOutlined, DownOutlined, HolderOutlined, PictureOutlined, PlusOutlined} from '@ant-design/icons';
import {Button, Select, Switch} from 'antd';
import {TextEditor} from '../../Editor';
import {DemoTextFooter} from '../../DemoTextFooter';
import type {ToolOrderItem} from '../../ToolPanels';
import './survey-section.css';

type Answer={id:string;text:string;other?:boolean;imageName?:string;next:string};
type Question={id:string;text:string;type:'single'|'multiple';randomize:boolean;imageName?:string;collapsed:boolean;answers:Answer[]};
const answerTools:ToolOrderItem[]=['textType','builtin-format','bold','italic','underline','strike','builtin-paragraph','list','alignment','builtin-insert','link'];
const questionTools:ToolOrderItem[]=[...answerTools,'table','image'];
const initialQuestions:Question[]=[
 {id:'question-1',text:'Какую книгу написал Оруэлл?',type:'single',randomize:true,collapsed:false,answers:[
  {id:'answer-1',text:'1984',next:'next'},
  {id:'answer-2',text:'Самый богатый человек в Вавилоне',next:'next'},
  {id:'answer-3',text:'Сказать жизни «да!»: психолог в концлагере',next:'next'},
 ]},
 {id:'question-2',text:'Сколько будет 2+2?',type:'multiple',randomize:false,collapsed:false,answers:[
  {id:'answer-4',text:'Кто вам правду скажет?',next:'next'},
  {id:'answer-5',text:'С такими вопросами, я домой!',next:'next'},
  {id:'answer-6',text:'В школе химию не проходили, ответа не будет!',next:'next'},
  {id:'answer-7',text:'Ответ 5',next:'next'},
 ]},
];

function RichField({value,onChange,label,question=false,editorRef,onFocusEditor}:{value:string;onChange:(value:string)=>void;label:string;question?:boolean;editorRef?:{current:TiptapEditor|null};onFocusEditor?:(editor:TiptapEditor|null)=>void}){
 const localRef=useRef<TiptapEditor|null>(null);
 const currentRef=editorRef??localRef;
 return <div className="survey-rich-field" role="group" aria-label={label} onFocusCapture={()=>onFocusEditor?.(currentRef.current)}>
  <TextEditor value={value} onChange={onChange} placeholder="Введите" layout="One" density="Short" tools="Short" iconSize={16} section="survey" toolOrder={question?questionTools:answerTools} customMode editorRef={currentRef}/>
 </div>;
}

export function SurveySection(){
 const [questions,setQuestions]=useState<Question[]>(initialQuestions);
 const firstQuestionEditor=useRef<TiptapEditor|null>(null);
 const activeEditor=useRef<TiptapEditor|null>(null);
 const updateQuestion=(id:string,change:(question:Question)=>Question)=>setQuestions(items=>items.map(item=>item.id===id?change(item):item));
 const updateAnswer=(questionId:string,answerId:string,change:(answer:Answer)=>Answer)=>updateQuestion(questionId,question=>({...question,answers:question.answers.map(answer=>answer.id===answerId?change(answer):answer)}));
 const addAnswer=(questionId:string,other=false)=>updateQuestion(questionId,question=>({...question,answers:[...question.answers,{id:crypto.randomUUID(),text:other?'Другое':'',other,next:'next'}]}));
 const uploadQuestion=(id:string,file?:File)=>{if(file)updateQuestion(id,question=>({...question,imageName:file.name}));};
 const uploadAnswer=(questionId:string,answerId:string,file?:File)=>{if(file)updateAnswer(questionId,answerId,answer=>({...answer,imageName:file.name}));};
 const moveAnswer=(questionId:string,fromId:string,toId:string)=>updateQuestion(questionId,question=>{const answers=[...question.answers];const from=answers.findIndex(item=>item.id===fromId);const to=answers.findIndex(item=>item.id===toId);if(from<0||to<0||from===to)return question;answers.splice(to,0,answers.splice(from,1)[0]);return {...question,answers};});
 return <section className="survey-section" aria-label="Опросы">
  <h1>Создать опрос</h1>
  <div className="survey-progress" aria-label="Этапы создания опроса"><span><CheckOutlined/> <span>Заполнен<small>Общие настройки</small></span></span><i/><span><CheckOutlined/> <span>Заполнен<small>Настройки ограничений и вознаграждений</small></span></span><i/><span className="is-current"><b>3</b> <span>Заполняется<small>Конструктор вопросов</small></span></span><i/><span className="is-waiting"><b>4</b> <span>Ожидает<small>Предпросмотр опроса и его публикация</small></span></span></div>
  <h2>Конструктор вопросов</h2>
  <div className="survey-questions">{questions.map((question,index)=><article className="survey-question" key={question.id}>
   <header className="survey-question-header"><button type="button" aria-label={question.collapsed?'Развернуть вопрос':'Свернуть вопрос'} aria-expanded={!question.collapsed} onClick={()=>updateQuestion(question.id,current=>({...current,collapsed:!current.collapsed}))}><DownOutlined className={question.collapsed?'is-collapsed':''}/></button><HolderOutlined className="survey-holder" aria-hidden="true"/><strong>Вопрос {index+1}</strong><button type="button" aria-label={`Удалить вопрос ${index+1}`} onClick={()=>setQuestions(items=>items.filter(item=>item.id!==question.id))}><DeleteOutlined/></button></header>
   {!question.collapsed&&<div className="survey-question-body">
    <div className="survey-question-top"><div className="survey-question-text"><span className="survey-label"><b>*</b> Текст вопроса</span><RichField question label={`Текст вопроса ${index+1}`} value={question.text} onChange={text=>updateQuestion(question.id,current=>({...current,text}))} editorRef={index===0?firstQuestionEditor:undefined} onFocusEditor={editor=>{activeEditor.current=editor;}}/></div><label className="survey-upload"><PictureOutlined/><span>{question.imageName??'Загрузить'}</span><input type="file" accept="image/*" onChange={event=>uploadQuestion(question.id,event.target.files?.[0])}/></label><div className="survey-type"><span className="survey-label"><b>*</b> Тип вопроса</span><Select aria-label={`Тип вопроса ${index+1}`} value={question.type} onChange={type=>updateQuestion(question.id,current=>({...current,type}))} options={[{value:'single',label:'Один из списка'},{value:'multiple',label:'Несколько из списка'}]}/></div><label className="survey-random"><Switch size="small" checked={question.randomize} onChange={randomize=>updateQuestion(question.id,current=>({...current,randomize}))}/><span>Рандомизация ответов</span></label></div>
    <div className="survey-answers">{question.answers.map((answer,answerIndex)=><div className="survey-answer" key={answer.id} onDragOver={event=>event.preventDefault()} onDrop={event=>{event.preventDefault();const fromId=event.dataTransfer.getData('application/x-survey-answer');if(fromId)moveAnswer(question.id,fromId,answer.id);}}><span className="survey-answer-handle" draggable onDragStart={event=>{event.dataTransfer.setData('application/x-survey-answer',answer.id);event.dataTransfer.effectAllowed='move';}} title="Переместить ответ"><HolderOutlined/></span><span className="survey-choice" aria-hidden="true">{question.type==='single'?'○':'□'}</span><RichField label={`Ответ ${answerIndex+1}`} value={answer.text} onChange={text=>updateAnswer(question.id,answer.id,current=>({...current,text}))} onFocusEditor={editor=>{activeEditor.current=editor;}}/><label className="survey-upload"><PictureOutlined/><span>{answer.imageName??'Загрузить'}</span><input type="file" accept="image/*" onChange={event=>uploadAnswer(question.id,answer.id,event.target.files?.[0])}/></label>{question.type==='single'&&<Select className="survey-next" aria-label={`Переход после ответа ${answerIndex+1}`} value={answer.next} onChange={next=>updateAnswer(question.id,answer.id,current=>({...current,next}))} options={[{value:'next',label:'Переход к следующему вопросу (при наличии)'},{value:'finish',label:'Завершить опрос'},...questions.filter(item=>item.id!==question.id).map((item,number)=>({value:item.id,label:`Перейти к вопросу ${number+1}`}))]}/>}<button type="button" className="survey-delete-answer" aria-label={`Удалить ответ ${answerIndex+1}`} onClick={()=>updateQuestion(question.id,current=>({...current,answers:current.answers.filter(item=>item.id!==answer.id)}))}><DeleteOutlined/></button></div>)}</div>
    <div className="survey-add-answer"><Button type="link" icon={<PlusOutlined/>} onClick={()=>addAnswer(question.id)}>Добавить ответ</Button><span>или</span><Button type="link" icon={<PlusOutlined/>} onClick={()=>addAnswer(question.id,true)} disabled={question.answers.some(answer=>answer.other)}>Добавить ответ «Другое»</Button></div>
   </div>}
  </article>)}</div>
  <Button className="survey-add-question" type="link" icon={<PlusOutlined/>} onClick={()=>setQuestions(items=>[...items,{id:crypto.randomUUID(),text:'',type:'single',randomize:false,collapsed:false,answers:[{id:crypto.randomUUID(),text:'',next:'next'}]}])}>Добавить вопрос</Button>
  <DemoTextFooter onAdd={()=>{const editor=activeEditor.current??firstQuestionEditor.current;editor?.chain().focus().insertContent('Пример текста для проверки оформления.').run();}} onClear={()=>(activeEditor.current??firstQuestionEditor.current)?.commands.clearContent()}/>
 </section>;
}
