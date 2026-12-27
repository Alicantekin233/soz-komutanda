# Tripo askerlerini oyuna yazar: model/tripo.bin, model/tripo-{b,k}.webp. Önce pisir.py ve yaz.py çalışmış olmalı (ortak iskelet, hareketler).
import ulke as L,pisir as P,sys
from pisir import R,G,Q,TA,TK,AT,MB,yap_yaya,yap_atli
P.sapka=L.eski;U={'han':1}
def yap(ad,u):
    from kur import Atlas
    P.A=Atlas(3072);k={};y=dict(atla=L.BAS+('feather','manipula','gladius.xml'),tri='piyade');z=dict(atla=TK)
    k['piyade0']=yap_yaya(R+'infantry_spearman_e.xml',**y);k['kilic0']=yap_yaya(R+'infantry_swordsman_e.xml',**{**y,'atla':L.BAS+('feather',)},yeni={'shield':'props/units/shields/scutum_rome_isp_08.xml'})
    k['piyade1']=yap_yaya(G+'infantry_spearman_e.xml',**y);k['kilic1']=yap_yaya(G+'infantry_swordsman_e.xml',**{**y,'atla':L.BAS+('feather','manipula')},sec=1)
    b=R+'infantry_swordsman_e.xml';k['tufek0']=yap_yaya(b,tuf=1,tri='tufekli',**z);k['nefer0']=yap_yaya(b,tuf=1,tri='siper',**z)  # iki taraf aynı modeli kendi rengiyle giyer
    for s in(0,1):
        m=[R+'cavalry_spearman_e_m.xml',G+'cavalry_swordsman_e_m.xml'][s]
        for a,t in(('suvT','tufekli'),('suvN','siper')):k[f'{a}{s}']=yap_atli(m,[('rider',G+'cavalry_swordsman_e_r.xml',dict(atla=TA,tri=t))],at_doku=AT)
    for p in k.values():
        n=L.n0[0] if p.isk is L.IB else L.n0[1];h=p.isk.ad.index('hip' if p.isk is L.IB else 'B0:hip');p.S=[[h if q>=n else q for q in l] for l in p.S]
    del L.IB.ad[L.n0[0]:],L.IA.ad[L.n0[1]:]
    return k
if __name__=='__main__':L.yaz(yap,{'tripo':1},on='')
