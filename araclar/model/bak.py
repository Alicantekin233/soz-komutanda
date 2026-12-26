from oku import *
import sys
for f in ['units/romans/infantry_spearman_e.xml','units/romans/infantry_swordsman_e.xml','units/gauls/infantry_spearman_e.xml','units/gauls/infantry_swordsman_e.xml','units/persians/infantry_archer_e.xml','units/macedonians/infantry_archer_e.xml','units/romans/cavalry_spearman_e_m.xml','units/romans/cavalry_spearman_e_r.xml','units/gauls/cavalry_swordsman_e_m.xml','units/gauls/cavalry_swordsman_e_r.xml','units/romans/hero_cavalry_swordsman_scipio_m.xml','units/persians/hero_cavalry_spearman_cyrus_m.xml']:
    a=aktor(f);print('##',f,a['ag'],a['doku'],len(a['dokular']))
    for k,v in a['taki'].items():
        if 'units/' in v and 'props' not in v:continue
        b=aktor(v);print('   ',k,v.split('/')[-1],b['ag'],b['doku'],len(b['dokular']),b['taki'])
    print('   ',{k:v[:2] for k,v in a['anim'].items() if k in('idle','walk','run','attack_melee','death','attack_ranged')})
d=Dae('meshes/skeletal/new/m_armor_tunic_short.dae') if 0 else Dae('meshes/skeletal/horse_lusitano.dae')
print([x for x in d.yer.values() if 'prop' in x])
m=d.ag()[0];print(m['X'].min(0),m['X'].max(0),len(m['X'])//3)
b=Dae('meshes/skeletal/new/m_armor_tunic_short.dae');m=b.ag()[0];W=b.dunya();print(m['X'].min(0),m['X'].max(0));print({k:W[k][:3,3].round(2).tolist() for k in('hip','head','hand_R','foot_L','prop-weapon_R','prop-head','prop-shield')})
