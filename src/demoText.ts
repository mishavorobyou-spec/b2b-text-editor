import type {JSONContent} from '@tiptap/core';
import type {Editor} from '@tiptap/react';
import {NodeSelection} from '@tiptap/pm/state';

export const demoText=`Современный текстовый редактор помогает готовить материалы для карточек, лендингов и внутренних страниц. Автор может сосредоточиться на содержании, а инструменты оформления поддерживают единый стиль и понятную структуру документа.

Перед публикацией рекомендуется проверить основные элементы:
• заголовки отражают смысл разделов;
• абзацы раскрывают одну мысль;
• ссылки ведут на актуальные страницы;
• списки используются для порядка или сравнения;
• ключевые формулировки выделены последовательно.

Работу удобно начинать с черновика: записать основные идеи, распределить их по разделам, затем уточнить формулировки и добавить ссылки. После этого текст стоит перечитать целиком, проверить факты, орфографию и отображение на разных размерах экрана.

Финальная версия должна быть ясной, полезной и готовой к согласованию с командой.`;
function demoBlocks():JSONContent[]{
 const blocks:JSONContent[]=[];
 let items:JSONContent[]=[];
 const finishList=()=>{if(items.length){blocks.push({type:'bulletList',content:items});items=[];}};
 for(const line of demoText.split('\n')){
  const text=line.trim();
  if(!text){finishList();continue;}
  if(text.startsWith('• '))items.push({type:'listItem',content:[{type:'paragraph',content:[{type:'text',text:text.slice(2)}]}]});
  else{finishList();blocks.push({type:'paragraph',content:[{type:'text',text}]});}
 }
 finishList();
 return blocks;
}
export function insertDemoText(editor:Editor|null|undefined){
 if(!editor)return;
 const {selection,doc}=editor.state;
 let wrapPos:number|undefined;
 if(selection instanceof NodeSelection&&selection.node.type.name==='centerImageWrap')wrapPos=selection.from;
 else for(let depth=selection.$from.depth;depth>0;depth--){if(selection.$from.node(depth).type.name==='centerImageWrap'){wrapPos=selection.$from.before(depth);break;}}
 if(wrapPos!==undefined){
  const wrap=doc.nodeAt(wrapPos);
  const at=selection instanceof NodeSelection&&wrap?wrapPos+2+wrap.child(0).content.size:selection.to;
  editor.chain().focus().insertContentAt(at,demoText.replace(/\s*\n\s*/g,' ')).run();
  return;
 }
 editor.chain().focus().insertContentAt(selection.to,demoBlocks()).run();
}
