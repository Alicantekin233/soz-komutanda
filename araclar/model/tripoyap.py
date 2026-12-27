# Tripo askerlerini oyuna yazar: model/tripo.bin, model/tripo-{b,k}.webp. Önce pisir.py ve yaz.py çalışmış olmalı (ortak iskelet, hareketler).
import ulke as L,pisir as P,sys
from pisir import R,G,Q,TA,TK,AT,MB,yap_yaya,yap_atli
P.sapka=L.sapka;U={'han':1}
def yap(ad,u):
    from kur import Atlas
    P.A=Atlas(4096);k={};y=dict(atla=L.BAS+('feather','manipula','gladius.xml'),tri='piyade');z=dict(atla=TK)
    k['piyade0']=yap_yaya(R+'infantry_spearman_e.xml',**y);k['kilic0']=yap_yaya(R+'infantry_swordsman_e.xml',**{**y,'tri':'pullu','atla':L.BAS+('feather',)},yeni={'shield':'props/units/shields/scutum_rome_isp_08.xml'})
    k['piyade1']=yap_yaya(G+'infantry_spearman_e.xml',**y);k['kilic1']=yap_yaya(G+'infantry_swordsman_e.xml',**{**y,'tri':'pullu','atla':L.BAS+('feather','manipula')})
    b=R+'infantry_swordsman_e.xml';k['tufek0']=yap_yaya(b,tuf=1,tri='tufekli',**z);k['nefer0']=yap_yaya(b,tuf=1,tri='siper',**z)  # iki taraf aynı modeli kendi rengiyle giyer
    k['okcu0']=yap_yaya(P.M_+'infantry_archer_e.xml',atla=L.BAS+('feather','pelte','pelta'),tri='okcu');k['okcu1']=yap_yaya(Q+'infantry_archer_e.xml',atla=L.BAS+('feather','pelte','pelta'),tri='okcu',sap='cicak',taraf=1);k['er0']=yap_yaya(b,tri='okcu',**z)
    k['suvari0']=yap_atli(R+'cavalry_spearman_e_m.xml',[('rider',R+'cavalry_spearman_e_r.xml',dict(atla=L.BAS+('feather','manipula'),tri='piyade'))],tri_at=True);k['suvari1']=yap_atli(G+'cavalry_swordsman_e_m.xml',[('rider',G+'cavalry_swordsman_e_r.xml',dict(atla=L.BAS+('feather','manipula'),tri='pullu'))],tri_at=True)
    k['kom']=yap_atli(R+'hero_cavalry_swordsman_scipio_m.xml',[('rider',R+'hero_cavalry_swordsman_scipio_r.xml',dict(atla=('hair','greave'),tri='pullu'))],tri_at=True);k['muhafiz1']=yap_atli(G+'hero_cavalry_swordsman_brennus_m.xml',[('rider',G+'hero_cavalry_swordsman_brennus_r.xml',dict(atla=('manipula','hair','greave'),tri='pullu'))],tri_at=True)
    for s in(0,):
        m=[R+'cavalry_spearman_e_m.xml',G+'cavalry_swordsman_e_m.xml'][s]
        for a,t in(('suvT','tufekli'),('suvN','siper')):k[f'{a}{s}']=yap_atli(m,[('rider',G+'cavalry_swordsman_e_r.xml',dict(atla=TA,tri=t))],tri_at=True)
    for p in k.values():
        n=L.n0[0] if p.isk is L.IB else L.n0[1];h=p.isk.ad.index('hip' if p.isk is L.IB else 'B0:hip');p.S=[[h if q>=n else q for q in l] for l in p.S]
    del L.IB.ad[L.n0[0]:],L.IA.ad[L.n0[1]:]
    return k
if __name__=='__main__':L.yaz(yap,{'tripo':1},on='')
