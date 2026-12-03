export type EditorSection = 'none' | 'blog' | 'seo' | 'license' | 'guidelines' | 'survey';

export const editorSections: {value:EditorSection;label:string}[] = [
 {value:'none',label:'Раздел не выбран'},
 {value:'blog',label:'Блог'},
 {value:'seo',label:'SEO'},
 {value:'license',label:'Лицензия'},
 {value:'guidelines',label:'Гайдлайны'},
 {value:'survey',label:'Опросы'},
];

export const sectionCapabilities:Record<EditorSection,{contentElements:boolean}> = {
 none:{contentElements:true},
 blog:{contentElements:true},
 seo:{contentElements:true},
 license:{contentElements:false},
 guidelines:{contentElements:false},
 survey:{contentElements:false},
};
