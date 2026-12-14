export const seoSystemVariables=['domain','lang','languageCountry','websiteURL','preferredLanguage','collaboratorName','siteDomain','affiliateName','regionLanguage','hostDomain','selectedLanguage','associateName'] as const;
export const seoCustomVariables=['partner_name','countryLanguage','localeInfo','chosenLang'] as const;
// Older local documents can still contain these tags even though the current catalog omits them.
const seoLegacyVariables=['sport_type','languageCounry'] as const;
export const seoDateGroupRoots=['date','match_date'] as const;
export const seoDateFormats=['Y.m.d','Y-m-d','Y/m/d','Y.m.d H:i','Y-m-d H:i','Y/m/d H:i','d.m.Y','d-m-Y','d/m/Y','d.m.Y H:i','d-m-Y H:i','d/m/Y H:i','y.m.d','y-m-d','y/m/d','y.m.d H:i','y-m-d H:i','y/m/d H:i','m.Y','m-Y','m/Y','Y','m','d'];
export type SeoDateGroup='date'|'match_date';
export const seoGroupVariables=(group:SeoDateGroup)=>seoDateFormats.map(format=>`${group}::${format}`);
export const seoAllVariables=[...seoSystemVariables,...seoCustomVariables,...seoLegacyVariables,...seoDateGroupRoots,...seoGroupVariables('date'),...seoGroupVariables('match_date')];
const seoSystemVariableNames=new Set<string>([...seoSystemVariables,...seoDateGroupRoots,...seoGroupVariables('date'),...seoGroupVariables('match_date')]);
export const seoVariableKind=(name:string)=>seoSystemVariableNames.has(name.trim())?'system':'custom';
// The catalog is a suggestion list; manually entered placeholders may have any nonempty name.
export const isSeoVariable=(name:string)=>Boolean(name.trim())&&!/[{}\r\n]/.test(name);
export const seoVariableText=(name:string)=>`{{${name}}}`;
