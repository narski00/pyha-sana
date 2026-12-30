"""Writes every index slot of whole modules as JSON lines [book, chapter, verse, raw text], read with pysword, for compare.js.
Usage: python -I dump_pysword.py <folder with zips> <output folder> Module,Module"""
import sys,json,functools,os
from pysword.modules import SwordModules
from pysword.bible import SwordBible
Z,out=sys.argv[1:3]
for n in sys.argv[3].split(','):
    m=SwordModules(Z+'/'+n+'.zip'); p=m.parse_modules()[n]
    drv=p['moddrv'].lower().replace('com','text')
    enc=p.get('encoding'); enc=enc.lower() if enc else None
    b=SwordBible(os.path.join(m._module_paths[n],p['datapath']),drv,p.get('versification','kjv').lower(),enc,p.get('sourcetype','OSIS'),p.get('blocktype','BOOK'),p.get('compresstype','ZIP'))
    if hasattr(b,'_decompressed_text'): b._decompressed_text=functools.lru_cache(4)(b._decompressed_text)
    _g=b._text_for_index
    def tfi(t,i):
        r=_g(t,i)
        return None if isinstance(r,bytes) else r
    b._text_for_index=tfi
    st=b.get_structure(); st._update_book_offsets()
    with open(out+'/'+n+'.jsonl','w',encoding='utf8') as f:
        for t,bks in st.get_books().items():
            for bk in bks:
                o=st._book_offsets[bk.name]
                f.write(json.dumps([bk.osis_name,0,0,b._text_for_index(t,o)],ensure_ascii=False)+'\n')
                for c in range(1,bk.num_chapters+1):
                    s=o+bk.chapter_offset(c-1)-1
                    for v in range(0,bk.chapter_lengths[c-1]+1):
                        f.write(json.dumps([bk.osis_name,c,v,b._text_for_index(t,s+v)],ensure_ascii=False)+'\n')
    print(n,p['moddrv'],'ok',flush=True)
