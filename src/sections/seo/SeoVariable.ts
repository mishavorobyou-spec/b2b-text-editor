import {Node} from '@tiptap/core';
import {Plugin, TextSelection} from '@tiptap/pm/state';
import type {EditorView} from '@tiptap/pm/view';
import {isSeoVariable, seoVariableText} from './seoVariables';

export const variablePattern=/\{\{([^{}\r\n]+)\}\}/g;
type SeoVariableKind='custom'|'system';
const variableKind=(value:unknown):SeoVariableKind=>value==='system'?'system':'custom';

function variableAt(view:EditorView, element:HTMLElement){
 const position=view.posAtDOM(element,0);
 const node=view.state.doc.nodeAt(position);
 return node?.type.name==='seoVariable'?position:null;
}

export const SeoVariable=Node.create<{enabled:boolean}>({
 name:'seoVariable',group:'inline',inline:true,atom:true,selectable:true,
 addOptions(){return {enabled:false};},
 addAttributes(){return {name:{default:''},kind:{default:'custom'}};},
 parseHTML(){return [{tag:'span[data-seo-variable]',getAttrs:element=>{const {seoVariable:name,seoVariableKind:kind}=(element as HTMLElement).dataset;return name&&isSeoVariable(name)?{name,kind:variableKind(kind)}:false;}}];},
 renderHTML({node}){const name=String(node.attrs.name),kind=variableKind(node.attrs.kind);return ['span',{'data-seo-variable':name,'data-seo-variable-kind':kind,class:`seo-variable seo-variable-inline${kind==='custom'?' is-custom':''}`,contenteditable:'false',draggable:'true'},['img',{src:'/icons/seo-variable-drag.svg',alt:'',draggable:'false'}],name];},
 renderText({node}){return seoVariableText(String(node.attrs.name));},
 addProseMirrorPlugins(){if(!this.options.enabled)return [];const type=this.type;let draggedPosition:number|null=null;return [new Plugin({
  view(view){const dropOutside=(event:DragEvent)=>{
   if(draggedPosition===null||view.dom.contains(event.target as globalThis.Node))return;
   event.preventDefault();
   const node=view.state.doc.nodeAt(draggedPosition);
   if(node?.type===type)view.dispatch(view.state.tr.delete(draggedPosition,draggedPosition+node.nodeSize));
   draggedPosition=null;
  };
  document.addEventListener('drop',dropOutside,true);
  return {destroy(){document.removeEventListener('drop',dropOutside,true);}};
  },
  appendTransaction(transactions,_oldState,newState){
   if(!transactions.some(transaction=>transaction.docChanged))return null;
   const matches:{from:number;to:number;name:string}[]=[];
   newState.doc.descendants((node,position)=>{
    if(!node.isText)return;
    for(const match of node.text!.matchAll(variablePattern))if(isSeoVariable(match[1]))matches.push({from:position+match.index!,to:position+match.index!+match[0].length,name:match[1].trim()});
   });
   if(!matches.length)return null;
   const transaction=newState.tr;
   for(const match of matches.reverse())transaction.replaceWith(match.from,match.to,type.create({name:match.name,kind:'custom'}));
   return transaction;
  },
  props:{
   handleDOMEvents:{dragstart(view,event){
    const target=event.target;
    const element=(target instanceof Element?target:target instanceof Text?target.parentElement:null)?.closest<HTMLElement>('[data-seo-variable]')??null;
    if(!element||!view.dom.contains(element))return false;
    const position=variableAt(view,element);
    if(position===null)return false;
    draggedPosition=position;
    const name=element.dataset.seoVariable??'';
    event.dataTransfer?.setData('application/x-b2b-seo-variable',name);
    event.dataTransfer?.setData('application/x-b2b-seo-variable-kind',variableKind(element.dataset.seoVariableKind));
    event.dataTransfer?.setData('text/plain',seoVariableText(name));
    if(event.dataTransfer)event.dataTransfer.effectAllowed='move';
    return true;
   },dragend(view,event){
    if(draggedPosition!==null&&event.clientX>0&&event.clientY>0){
     const target=document.elementFromPoint(event.clientX,event.clientY);
     if(target&&!view.dom.contains(target)){
      const node=view.state.doc.nodeAt(draggedPosition);
      if(node?.type===type)view.dispatch(view.state.tr.delete(draggedPosition,draggedPosition+node.nodeSize));
     }
    }
    draggedPosition=null;return false;
   }},
   handleDrop(view,event){
  const name=event.dataTransfer?.getData('application/x-b2b-seo-variable');
  if(!name||!isSeoVariable(name))return false;
  const kind=variableKind(event.dataTransfer?.getData('application/x-b2b-seo-variable-kind'));
  const position=view.posAtCoords({left:event.clientX,top:event.clientY})?.pos;
  if(position===undefined||!view.state.doc.resolve(position).parent.inlineContent)return false;
  event.preventDefault();
  const transaction=view.state.tr;
  if(draggedPosition!==null&&view.state.doc.nodeAt(draggedPosition)?.type===type){
   if(position===draggedPosition||position===draggedPosition+1){draggedPosition=null;return true;}
   transaction.delete(draggedPosition,draggedPosition+1);
  }
  const insertion=transaction.mapping.map(position);
  transaction.insert(insertion,type.create({name,kind}));
  transaction.setSelection(TextSelection.create(transaction.doc,insertion+1));
  draggedPosition=null;
  view.dispatch(transaction.scrollIntoView());view.focus();return true;
  }}
 })];},
});
