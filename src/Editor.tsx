import React, {useEffect,useState} from 'react';
import {Popover, Tooltip} from 'antd';
import {EditorContent, type Editor as TiptapEditor} from '@tiptap/react';
import {FormattingControls, defaultFormat, type TextFormat, type FormatTool} from './TextFormatting';
import {useTextDocument, type EditingAction, type InlineFormat, type InlineTool, type ListStyle, type ParagraphFormat, type ParagraphTool} from './useTextDocument';
import {icons} from './all-assets';
import {PanelTrigger, ToolMenuRow, alignmentMenuOptions, listMenuOptions, menuIcon, toolMenuIcon, toolLabels, panelForIcon, defaultToolOrder, isToolSeparator, isToolCategory, type AssignableToolId, type ConfigurableToolId, type BuiltinSeparatorId, type ToolOrderItem, type LinkPanelActions, type SearchPanelActions, type TablePanelActions, type ImagePanelActions, type VideoPanelActions, type SeoImageActions, type ColorPanelActions, type SymbolPanelActions} from './ToolPanels';
import type {ContentElementKind} from './ContentElement';
import {sectionCapabilities, type EditorSection} from './editorSections';
import {ToolbarOverflow} from './ToolbarOverflow';
import './editor.css';

export type EditorState = 'Default'|'Hover'|'Focused'|'Typing'|'Filled'|'Disabled'|'Error';
export type ToolbarProps = {state?: EditorState; layout?: 'One'|'Two'|'Three'; density?: 'High'|'Short'; tools?: 'Full'|'Short';iconSize?:16|20;imageMode?:'standard'|'seo';section?:EditorSection;toolOrder?:ToolOrderItem[];hiddenTools?:AssignableToolId[];hiddenSeparators?:BuiltinSeparatorId[];customMode?:boolean};
export type EditorProps = ToolbarProps & {value: string; onChange: (value:string)=>void; placeholder?:string; toolbarOnly?:boolean; editorRef?:React.MutableRefObject<TiptapEditor|null>; seoVariables?:boolean};
const Icon = ({name,small=false}:{name:string;small?:boolean})=><img className={small?'ed-caret':'ed-icon'} src={icons['img'+name]} alt="" draggable={false}/>;
const InteractiveIcon=({name}:{name:string})=><span className="ed-tool-icon"><Icon name={name}/><img className="ed-icon ed-hover-icon" src={`/icons/toolbar-hover-${name}.svg`} alt="" draggable={false}/></span>;
const InteractiveCaret=()=> <span className="ed-caret-icon"><Icon name="IconCaretDownOutlined" small/><img className="ed-caret ed-hover-icon" src="/icons/toolbar-hover-IconCaretDownOutlined.svg" alt="" draggable={false}/></span>;
const Separator = ()=> <span className="ed-divider" aria-hidden="true"><img src={icons.imgDividerVertical} alt=""/></span>;
const basic:[InlineTool,string,string,string,string?][]=[
  ['bold','IconBoldOutlined','Жирный текст','e5696.svg','e3054.svg'],
  ['italic','IconItalicOutlined','Курсивный текст','6e58c.svg','75971.svg'],
  ['underline','IconUnderlineOutlined','Подчеркнутый текст','a58d2.svg','05995.svg'],
  ['strike','IconStrikethroughOutlined','Зачеркнутый текст','61108.svg','a7d9e.svg'],
  ['clear','IconClearOutlined','Очистка форматирования','746dc.svg'],
];
const emptyInline:InlineFormat={bold:false,italic:false,underline:false,strike:false,code:false};
const emptyParagraph:ParagraphFormat={alignment:'left',canShiftRight:false,canShiftLeft:false};
const paragraphs:[ParagraphTool,string,string,string?][]=[['alignment','IconAlignLeftOutlined','Выравнивание','arrow'],['list','IconOrderedListOutlined','Список','arrow'],['shiftRight','IconMenuUnfoldOutlined','Сместить вправо'],['shiftLeft','IconMenuFoldOutlined','Сместить влево'],['lineSpacing','StateDefaultSizeDefault1','Межстрочное расстояние'],['paragraphSpacing','StateDefaultSizeDefault','Расстояние между абзацами']];
const actions:[string,string,EditingAction?][]=[['IconReplaceSearchOutlined','Найти и заменить'],['IconCopyOutlined','Копировать','copy'],['IconSnippetsOutlined','Вставить','paste'],['IconScissorOutlined','Вырезать','cut'],['IconActionBackOutlined','Действие назад','undo'],['IconActionForwardOutlined','Действие вперёд','redo']];
const formatTools:FormatTool[]=['textType','font','fontSize'];
const insertOptions:[ContentElementKind,string][]=[['button','Кнопка'],['attention','Блок внимания'],['disclaimer','Дисклеймер'],['quote','Цитата'],['definition','Определение']];

function ContentInsertMenu({disabled,inMenu,onInsert}:{disabled:boolean;inMenu:boolean;onInsert:(kind:ContentElementKind)=>void}){
 const [open,setOpen]=useState(false);
 const label='Вставить элемент';
 return <Popover trigger="click" placement="bottom" arrow={{pointAtCenter:true}} open={open&&!disabled} onOpenChange={setOpen} destroyOnHidden overlayClassName="editor-popover" content={
  <div className="tool-panel menu-panel" aria-label={label} role="menu" onKeyDown={event=>{if(event.key==='Escape'){event.stopPropagation();setOpen(false);}}}>
   <div className="panel-menu">{insertOptions.map(([kind,name])=><ToolMenuRow key={kind} role="menuitem" icon={`/icons/content-menu-${kind}.svg`} label={name} onClick={()=>{onInsert(kind);setOpen(false);}}/>)}</div>
  </div>
 }>
  <span className="panel-trigger" data-open={open&&!disabled}>{inMenu?<ToolMenuRow icon={toolMenuIcon('content')} label={label} disabled={disabled}/>:<Tooltip title={label}><button type="button" className="ed-tool ed-hoverable-tool ed-content-tool" aria-label={label} disabled={disabled} onMouseDown={event=>event.preventDefault()}><span className="ed-tool-icon"><img className="ed-icon" src="/icons/content-plus.svg" alt=""/><img className="ed-icon ed-hover-icon" src="/icons/content-plus-hover.svg" alt=""/></span></button></Tooltip>}</span>
 </Popover>;
}

export function EditorToolbar({state='Default',layout='One',density='High',tools='Full',iconSize=20,imageMode='standard',section='none',toolOrder=defaultToolOrder,hiddenTools=[],hiddenSeparators=[],customMode=false,format=defaultFormat,inline=emptyInline,paragraph=emptyParagraph,onFormatChange=()=>{},onInlineAction=()=>{},onParagraphAction=()=>{},onEditingAction=()=>{},onInsertContentElement=()=>{},linkActions,searchActions,tableActions,imageActions,videoActions,seoImageActions,colorActions,symbolActions}:ToolbarProps & {format?:TextFormat;inline?:InlineFormat;paragraph?:ParagraphFormat;onFormatChange?:(tool:FormatTool,value:string)=>void;onInlineAction?:(tool:InlineTool)=>void;onParagraphAction?:(tool:ParagraphTool,value?:string)=>void;onEditingAction?:(action:EditingAction)=>void;onInsertContentElement?:(kind:ContentElementKind)=>void;linkActions?:LinkPanelActions;searchActions?:SearchPanelActions;tableActions?:TablePanelActions;imageActions?:ImagePanelActions;videoActions?:VideoPanelActions;seoImageActions?:SeoImageActions;colorActions?:ColorPanelActions;symbolActions?:SymbolPanelActions}){
  const disabled=state==='Disabled';
  const [overflowOpen,setOverflowOpen]=useState(false);
  const hiddenConfigurable=hiddenTools.filter((id):id is ConfigurableToolId=>id!=='textType'&&id!=='font'&&id!=='fontSize');
  const availableListTools=toolOrder.filter((id):id is 'orderedList'|'bulletList'=>(id==='orderedList'||id==='bulletList')&&!hiddenTools.includes(id));
  const listOptions:ListStyle[]=availableListTools.map(id=>id==='orderedList'?'ordered':'bullet');
  const tool=(name:string,label:string,decoration?:string,onClick?:()=>void,inMenu=false)=>{const id=panelForIcon[name];const isCode=name==='IconCodeOutlined';const isForward=name==='IconActionForwardOutlined';const run=isCode?()=>onInlineAction('code'):onClick;const button=<button type="button" className={`ed-tool ed-hoverable-tool${isCode?' ed-code-tool':''}${isForward?' ed-action-forward':''}`} aria-label={label} aria-pressed={isCode?inline.code:undefined} disabled={disabled} onMouseDown={e=>e.preventDefault()} onClick={run}><InteractiveIcon name={name}/>{decoration==='arrow'&&<InteractiveCaret/>}{decoration==='color'&&<span className="ed-swatch" style={{backgroundColor:id==='color'||id==='highlight'||id==='cellColor'?colorActions?.state[id]??'#1677ff':'#1677ff'}}/>}</button>;const trigger=inMenu?<ToolMenuRow icon={id?toolMenuIcon(id):menuIcon(name)} label={label} disabled={disabled} pressed={isCode?inline.code:undefined} onClick={run?()=>{run();setOverflowOpen(false);}:undefined}/>:<Tooltip title={label}>{button}</Tooltip>;return id?<PanelTrigger key={name} tool={id} inMenu={inMenu} disabled={disabled} linkActions={linkActions} searchActions={searchActions} tableActions={tableActions} imageActions={imageActions} videoActions={videoActions} imageMode={imageMode} seoImageActions={seoImageActions} colorActions={colorActions} symbolActions={symbolActions} hiddenTools={hiddenConfigurable}>{trigger}</PanelTrigger>:trigger;};
  const basicTool=([id,name,label,hoverIcon,activeHoverIcon]:typeof basic[number],inMenu:boolean)=>{
    const active=id!=='clear'&&inline[id];
    if(inMenu)return <ToolMenuRow icon={menuIcon(name)} label={label} disabled={disabled} pressed={id==='clear'?undefined:active} onClick={()=>{onInlineAction(id);setOverflowOpen(false);}}/>;
    return <Tooltip key={id} title={label}><button type="button" className="ed-tool ed-basic-tool" aria-label={label} aria-pressed={id==='clear'?undefined:active} disabled={disabled} onMouseDown={e=>e.preventDefault()} onClick={()=>onInlineAction(id)}><span className="ed-basic-icon"><img className="ed-icon" src={active?`/icons/${hoverIcon}`:icons['img'+name]} alt=""/><img className="ed-basic-hover" src={`/icons/${active&&activeHoverIcon?activeHoverIcon:hoverIcon}`} alt=""/></span></button></Tooltip>;
  };
  const paragraphTool=([id,name,label,decoration]:typeof paragraphs[number],options?:ListStyle[],inMenu=false)=>{
    const unavailable=id==='shiftRight'&&!paragraph.canShiftRight||id==='shiftLeft'&&!paragraph.canShiftLeft;
    const button=<button type="button" className="ed-tool ed-paragraph-tool ed-hoverable-tool" aria-label={label} disabled={disabled||unavailable} onMouseDown={e=>e.preventDefault()} onClick={id==='shiftRight'||id==='shiftLeft'?()=>onParagraphAction(id):undefined}><InteractiveIcon name={name}/>{decoration==='arrow'&&<InteractiveCaret/>}</button>;
    const panel=id==='alignment'?'alignment':id==='list'?'list':id==='lineSpacing'?'paragraph':id==='paragraphSpacing'?'lineHeight':undefined;
    const value=id==='alignment'?paragraph.alignment:id==='list'?paragraph.list:id==='lineSpacing'?paragraph.lineSpacing:paragraph.paragraphSpacing;
    if(inMenu&&(id==='alignment'||id==='list')){
      const rows=id==='alignment'?alignmentMenuOptions:listMenuOptions.filter(row=>!options||options.includes(row.value));
      return rows.map(row=><ToolMenuRow key={row.value} icon={menuIcon(row.icon)} label={row.label} disabled={disabled} pressed={value===row.value} onClick={()=>{onParagraphAction(id,row.value);setOverflowOpen(false);}}/>);
    }
    const menuTool=panel??id;
    const trigger=inMenu?<ToolMenuRow icon={toolMenuIcon(menuTool as 'paragraph'|'lineHeight'|'shiftRight'|'shiftLeft')} label={label} disabled={disabled||unavailable} onClick={panel?undefined:()=>{onParagraphAction(id);setOverflowOpen(false);}}/>:<Tooltip title={label}>{button}</Tooltip>;
    return panel?<PanelTrigger key={id} tool={panel} inMenu={inMenu} disabled={disabled} value={value} listOptions={options} onApply={selected=>onParagraphAction(id,selected)}>{trigger}</PanelTrigger>:<React.Fragment key={id}>{trigger}</React.Fragment>;
  };
  const listTool=(id:'orderedList'|'bulletList',inMenu:boolean)=>{
    const value:ListStyle=id==='orderedList'?'ordered':'bullet';
    const label=id==='orderedList'?'Нумерованный список':'Маркированный список';
    const name=id==='orderedList'?'IconOrderedListOutlined':'IconBarsOutlined';
    if(inMenu)return <ToolMenuRow icon={menuIcon(name)} label={label} disabled={disabled} pressed={paragraph.list===value} onClick={()=>{onParagraphAction('list',value);setOverflowOpen(false);}}/>;
    return <Tooltip key={id} title={label}><button type="button" className="ed-tool ed-hoverable-tool ed-list-tool" aria-label={label} aria-pressed={paragraph.list===value} disabled={disabled} onMouseDown={event=>event.preventDefault()} onClick={()=>onParagraphAction('list',value)}><InteractiveIcon name={name}/></button></Tooltip>;
  };
  const moreButton=<button type="button" className="ed-tool ed-hoverable-tool" aria-label="Дополнительные инструменты" disabled={disabled} onMouseDown={event=>event.preventDefault()}><InteractiveIcon name="IconMoreOutlined"/></button>;
  const configuredTool=(id:ToolOrderItem,inMenu=false)=>{
    if(isToolCategory(id))return null;
    if(isToolSeparator(id))return id.startsWith('builtin-')&&hiddenSeparators.includes(id as BuiltinSeparatorId)?null:<Separator key={id}/>;
    if(hiddenTools.some(tool=>tool===id))return null;
    if(id==='textType'||id==='font'||id==='fontSize')return inMenu
      ? <PanelTrigger tool={id} inMenu disabled={disabled} value={format[id]} onApply={value=>onFormatChange(id,value)}><ToolMenuRow icon={toolMenuIcon(id)} label={toolLabels[id]} disabled={disabled}/></PanelTrigger>
      : <FormattingControls key={id} compact={tools==='Short'} disabled={disabled} format={format} onChange={onFormatChange} only={[id]} useAntTextTypeIcon={section==='survey'}/>;
    const basicItem=basic.find(([key])=>key===id);
    if(basicItem)return basicTool(basicItem,inMenu);
    if(id==='fillColor')return tools==='Short'||customMode?tool('IconBgColorsOutlined','Цвет','arrow',undefined,inMenu):null;
    if(id==='cellColor'||id==='highlight'||id==='color'){
      if(tools!=='Full')return null;
      const name=id==='cellColor'?'IconFormatPainterOutlined':id==='highlight'?'IconHighlightOutlined':'IconFontColorsOutlined';
      const label=id==='cellColor'?'Цвет фона ячейки':id==='highlight'?'Цвет подчеркивания':'Цвет текста';
      return tool(name,label,'color',undefined,inMenu);
    }
    if(id==='orderedList'||id==='bulletList'){
      if(tools==='Full')return listTool(id,inMenu);
      if(id!==availableListTools[0])return null;
      return paragraphTool(['list',id==='orderedList'?'IconOrderedListOutlined':'IconBarsOutlined','Список','arrow'],listOptions,inMenu);
    }
    const paragraphId={alignment:'alignment',list:'list',paragraph:'lineSpacing',lineHeight:'paragraphSpacing'}[id];
    if(paragraphId){const item=paragraphs.find(([key])=>key===paragraphId);return item?paragraphTool(item,undefined,inMenu):null;}
    if(id==='shiftRight'||id==='shiftLeft'){const item=paragraphs.find(([key])=>key===id);return item?paragraphTool(item,undefined,inMenu):null;}
    if(id==='image'&&imageMode==='seo'||id==='seoImage'&&imageMode==='standard')return null;
    if(id==='content')return sectionCapabilities[section].contentElements?<ContentInsertMenu key={id} disabled={disabled} inMenu={inMenu} onInsert={kind=>{onInsertContentElement(kind);if(inMenu)setOverflowOpen(false);}}/>:null;
    const insertName={link:'IconLinkOutlined',anchor:'IconAnchor',table:'Icon',image:'IconPictureOutlined',seoImage:'IconPictureOutlined',video:'IconVideoCameraOutlined',symbol:'IconSpecialCharacterOutlined'}[id];
    if(insertName)return tool(insertName,id==='symbol'?'Специальный символ':id==='seoImage'?'Изображение SEO':({link:'Ссылка',anchor:'Якорь',table:'Таблица',image:'Изображение',video:'Видео'} as Record<string,string>)[id],undefined,undefined,inMenu);
    if(id==='code')return tool('IconCodeOutlined','Код',undefined,undefined,inMenu);
    if(id==='search')return tool('IconReplaceSearchOutlined','Найти и заменить',undefined,undefined,inMenu);
    const actionIndex={copy:1,paste:2,cut:3,undo:4,redo:5}[id];
    if(actionIndex){const [name,label,action]=actions[actionIndex];return tool(name,label,undefined,action?()=>onEditingAction(action):undefined,inMenu);}
    return null;
  };
  const ordered=customMode?toolOrder:[...formatTools,...toolOrder];
  const entries=Array.from(new Set(ordered)).flatMap(id=>{
    const control=configuredTool(id);
    return control?[{id,control,separator:isToolSeparator(id)}]:[];
  }).filter((entry,index,items)=>!entry.separator||(index>0&&!items[index-1].separator&&index<items.length-1));

  return <div role="toolbar" aria-label="Форматирование текста" className={`ed-toolbar ed-${density} ed-tools-${tools} ed-state-${state} ed-layout-${layout} ed-icon-${iconSize}`}>
    {layout==='Three'
      ? <ToolbarOverflow entries={entries} more={<Tooltip title="Дополнительные инструменты">{moreButton}</Tooltip>} disabled={disabled} open={overflowOpen} onOpenChange={setOverflowOpen} renderMenu={id=>configuredTool(id as ToolOrderItem,true)}/>
      : entries.map(entry=><React.Fragment key={entry.id}>{entry.control}</React.Fragment>)}
  </div>;
}

export function TextEditor({state,layout='One',density='High',tools='Full',iconSize=20,imageMode='standard',section='none',toolOrder,hiddenTools,hiddenSeparators,customMode,value,onChange,placeholder='Введите',toolbarOnly=false,editorRef,seoVariables=false}:EditorProps){
  const [focused,setFocused]=useState(false);
  const [hover,setHover]=useState(false);
  const {editor,format,inline,paragraph,link,table,colors,selectedImage,selectedVideo,apply,applyInline,insertSymbol,applyColor,applyParagraph,applyLink,setLinkSelectionPreview,createAnchor,deleteAnchor,renameAnchor,updateLinks,insertTable,applyTable,insertImage,insertVideo,insertSeoImageSlot,insertContentElement,search,replaceSearch,clearSearch,editingAction}=useTextDocument({value,onChange,disabled:state==='Disabled',placeholder,onFocus:()=>setFocused(true),onBlur:()=>setFocused(false),seoVariables});
  useEffect(()=>{if(editorRef)editorRef.current=editor;return()=>{if(editorRef)editorRef.current=null;};},[editor,editorRef]);
  const actualState=state??(focused?(value?'Typing':'Focused'):(hover?'Hover':value?'Filled':'Default'));
  const linkActions:LinkPanelActions={selectionText:link.text,hasSelection:link.hasSelection,applyLink:href=>{applyLink(href);},setSelectionPreview:setLinkSelectionPreview,createAnchor:(id,label)=>{createAnchor(id,label);},deleteAnchor,renameAnchor,updateLinks};
  const searchActions:SearchPanelActions={search,replace:(options,replacement,index,all)=>replaceSearch(options,replacement,index,all),clear:clearSearch};
  const tableActions:TablePanelActions={state:table,insert:insertTable,apply:applyTable};
  const imageActions:ImagePanelActions={selected:selectedImage,insert:insertImage};
  const videoActions:VideoPanelActions={selected:selectedVideo,insert:insertVideo};
  const seoImageActions:SeoImageActions={insert:insertSeoImageSlot};
  const colorActions:ColorPanelActions={state:colors,apply:applyColor};
  const symbolActions:SymbolPanelActions={insert:insertSymbol};
  return <div className={`text-editor ${toolbarOnly?'toolbar-only':''} editor-state-${actualState}`} onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)}>
    <EditorToolbar key={`${layout}-${density}-${tools}-${iconSize}-${imageMode}`} state={actualState} layout={layout} density={density} tools={tools} iconSize={iconSize} imageMode={imageMode} section={section} toolOrder={toolOrder} hiddenTools={hiddenTools} hiddenSeparators={hiddenSeparators} customMode={customMode} format={format} inline={inline} paragraph={paragraph} onFormatChange={apply} onInlineAction={applyInline} onParagraphAction={applyParagraph} onEditingAction={action=>{void editingAction(action);}} onInsertContentElement={insertContentElement} linkActions={linkActions} searchActions={searchActions} tableActions={tableActions} imageActions={imageActions} videoActions={videoActions} seoImageActions={seoImageActions} colorActions={colorActions} symbolActions={symbolActions}/>
    {!toolbarOnly&&<EditorContent editor={editor} className="rich-input" onMouseDownCapture={()=>document.dispatchEvent(new Event('editor-dismiss-popovers'))}/>}
  </div>;
}
