-- Günlük sayaçlar ve günün savaşı puanları. Kişiyi tanıtan hiçbir şey tutulmaz.
CREATE TABLE IF NOT EXISTS sayac(gun TEXT NOT NULL,ad TEXT NOT NULL,n INTEGER NOT NULL DEFAULT 0,PRIMARY KEY(gun,ad)) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS skor(gun TEXT NOT NULL,kim TEXT NOT NULL,puan INTEGER NOT NULL,ulke TEXT,lakap TEXT,zaman INTEGER,PRIMARY KEY(gun,kim)) WITHOUT ROWID;
