import library from './library.mjs';

// Only enumerated choices and furniture measurements can enter a draft.
const keys='matte satin polished fabric none discreet_appearance removable_parts compact_storage easy_cleaning modular_assembly bench chair stool bed frame daybed table mirror bell'.split(' ');
const phrases={
 en:'Matte|Satin|Polished|Fabric|None|Discreet appearance|Removable parts|Compact storage|Easy cleaning|Modular assembly|Bench|Chair|Stool|Bed|Frame|Daybed|Table|Mirror|Bell',
 ja:'マット|サテン|鏡面仕上げ|布地|なし|目立たない外観|取り外し可能な部品|省スペース収納|清掃のしやすさ|モジュール式組立|ベンチ|椅子|スツール|ベッド|フレーム|デイベッド|テーブル|鏡|ベル',
 ko:'무광|새틴|유광|패브릭|없음|눈에 띄지 않는 외관|탈착식 부품|공간 절약형 수납|간편한 청소|모듈식 조립|벤치|의자|스툴|침대|프레임|데이베드|테이블|거울|벨',
 es:'Mate|Satinado|Pulido|Tela|Sin tapizar|Aspecto discreto|Piezas extraíbles|Almacenaje compacto|Limpieza fácil|Montaje modular|Banco|Silla|Taburete|Cama|Estructura|Diván|Mesa|Espejo|Campana',
 de:'Matt|Seidenmatt|Poliert|Stoff|Ohne Bezug|Diskrete Optik|Abnehmbare Teile|Kompakter Stauraum|Leichte Reinigung|Modularer Aufbau|Bank|Stuhl|Hocker|Bett|Rahmen|Tagesbett|Tisch|Spiegel|Glocke',
 sv:'Matt|Satin|Polerad|Tyg|Ingen klädsel|Diskret utseende|Avtagbara delar|Kompakt förvaring|Enkel rengöring|Modulmontering|Bänk|Stol|Pall|Säng|Ram|Dagbädd|Bord|Spegel|Klocka',
 fi:'Matta|Silkinhimmeä|Kiillotettu|Kangas|Ei verhoilua|Huomaamaton ulkoasu|Irrotettavat osat|Kompakti säilytys|Helppo puhdistaa|Moduulirakenne|Penkki|Tuoli|Jakkara|Sänky|Runko|Leposohva|Pöytä|Peili|Kello',
 nb:'Matt|Silkematt|Polert|Stoff|Uten trekk|Diskré uttrykk|Avtakbare deler|Kompakt oppbevaring|Enkelt renhold|Modulær montering|Benk|Stol|Krakk|Seng|Ramme|Dagseng|Bord|Speil|Bjelle',
 it:'Opaco|Satinato|Lucido|Tessuto|Senza rivestimento|Aspetto discreto|Parti rimovibili|Contenitore compatto|Facile pulizia|Montaggio modulare|Panca|Sedia|Sgabello|Letto|Telaio|Divano letto|Tavolo|Specchio|Campanello',
 pt:'Mate|Acetinado|Polido|Tecido|Sem revestimento|Aspeto discreto|Peças amovíveis|Arrumação compacta|Limpeza fácil|Montagem modular|Banco|Cadeira|Tamborete|Cama|Estrutura|Divã|Mesa|Espelho|Campainha',
 fr:'Mat|Satiné|Poli|Tissu|Sans revêtement|Aspect discret|Pièces amovibles|Rangement compact|Entretien facile|Montage modulaire|Banc|Chaise|Tabouret|Lit|Cadre|Lit de repos|Table|Miroir|Cloche',
 nl:'Mat|Zijdeglans|Gepolijst|Stof|Geen bekleding|Discreet uiterlijk|Afneembare onderdelen|Compacte opbergruimte|Eenvoudige reiniging|Modulaire montage|Bank|Stoel|Kruk|Bed|Frame|Dagbed|Tafel|Spiegel|Bel',
 cs:'Matný|Saténový|Leštěný|Látka|Bez čalounění|Nenápadný vzhled|Odnímatelné díly|Kompaktní úložný prostor|Snadné čištění|Modulární sestava|Lavice|Židle|Stolička|Postel|Rám|Pohovka|Stůl|Zrcadlo|Zvonek'
};
export function localizedBrief(language,design,project,kind,quantity,dimensions,finish,upholstery,flags) {
  const {fields,labels}=library[language];
  const terms=phrases[language].split('|');
  const label=k=>labels[k] || terms[keys.indexOf(k)];
  const pair=(k,v)=>v && k+' · '+v;
  const lines=[labels.ask,pair(labels.project,labels[project]),pair(labels.kind,design?.names[language] || (kind&&label(kind))),
    pair(labels.quantity,quantity),pair(fields[2],dimensions && [dimensions.width,dimensions.depth,dimensions.height].filter(Boolean).join(' × ')+' '+dimensions.unit),
    pair(labels.frame,finish&&label(finish)),pair(labels.cover,upholstery&&label(upholstery)),
    pair(labels.priorities,flags.map(label).join(', '))];
  return {language,localized_draft:lines.filter(Boolean).join('\n'),review_fields:fields};
}
