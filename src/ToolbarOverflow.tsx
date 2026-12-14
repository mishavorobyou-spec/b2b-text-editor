import {useEffect,useLayoutEffect,useRef,useState,type ReactNode} from 'react';
import {Popover} from 'antd';

export type ToolbarEntry={id:string;control:ReactNode;separator:boolean};
const isSeparator=(entry:ToolbarEntry)=>entry.separator;

export function ToolbarOverflow({entries,more,disabled,open,onOpenChange,renderMenu}:{entries:ToolbarEntry[];more:ReactNode;disabled:boolean;open:boolean;onOpenChange:(open:boolean)=>void;renderMenu:(id:string)=>ReactNode}){
 const container=useRef<HTMLDivElement>(null);
 const rail=useRef<HTMLDivElement>(null);
 const [visibleCount,setVisibleCount]=useState(entries.length);
 const order=entries.map(entry=>entry.id).join('|');
 const entryCount=entries.length;

 useLayoutEffect(()=>{
  const area=container.current;
  const measureRail=rail.current;
  if(!area||!measureRail)return;
  const measure=()=>{
   if(!area.clientWidth)return;
   const styles=getComputedStyle(area);
   const gap=parseFloat(styles.columnGap)||0;
   const widths=Array.from(measureRail.children,child=>child.getBoundingClientRect().width);
   if(widths.length!==entryCount+1)return;
   const moreWidth=widths.pop()??0;
   const total=widths.reduce((sum,width)=>sum+width,0)+Math.max(0,widths.length-1)*gap;
   if(total<=area.clientWidth){setVisibleCount(entryCount);return;}
   let width=moreWidth;
   let count=0;
   while(count<widths.length&&width+gap+widths[count]<=area.clientWidth){
    width+=gap+widths[count++];
   }
   setVisibleCount(count);
  };
  measure();
  const observer=new ResizeObserver(measure);
  observer.observe(area);
  observer.observe(measureRail);
  return()=>observer.disconnect();
 },[entryCount,order]);

 const visible=entries.slice(0,visibleCount);
 const overflow=entries.slice(visibleCount);
 if(visible[visible.length-1]?.separator)visible.pop();
 if(overflow[0]?.separator)overflow.shift();
 const hasOverflow=overflow.some(entry=>!isSeparator(entry));
 useEffect(()=>{
  if(!open)return;
  if(!hasOverflow||disabled){onOpenChange(false);return;}
  const dismiss=()=>onOpenChange(false);
  document.addEventListener('editor-dismiss-popovers',dismiss);
  return()=>document.removeEventListener('editor-dismiss-popovers',dismiss);
 },[disabled,hasOverflow,onOpenChange,open]);

 return <div className="ed-overflow-line" ref={container}>
  <div className="ed-overflow-measure" aria-hidden="true"><div ref={rail} className="ed-overflow-rail">
   {entries.map(entry=><span className="ed-overflow-item" key={entry.id}>{entry.control}</span>)}
   <span className="ed-overflow-item">{more}</span>
  </div></div>
  {visible.map(entry=><span className="ed-overflow-item" key={entry.id} data-toolbar-tool={entry.id}>{entry.control}</span>)}
  {hasOverflow&&<Popover trigger="click" placement="bottomRight" arrow={{pointAtCenter:true}} open={open&&!disabled} onOpenChange={onOpenChange} destroyOnHidden overlayClassName="editor-popover panel-more"
   content={<div className="tool-panel menu-panel more-panel" role="dialog" aria-label="Дополнительные инструменты" onKeyDown={event=>{if(event.key==='Escape'){event.stopPropagation();onOpenChange(false);}}}><div className="panel-menu">{overflow.map(entry=>entry.separator?<hr className="tool-menu-divider" key={entry.id}/>:<div className="tool-overflow-entry" key={entry.id} data-overflow-tool={entry.id}>{renderMenu(entry.id)}</div>)}</div></div>}>
   <span className="panel-trigger" data-open={open&&!disabled}>{more}</span>
  </Popover>}
 </div>;
}
