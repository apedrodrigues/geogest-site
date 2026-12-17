set -e
cd /home/claude/pdm
python3 pdm3.py > pdm3.log 2>&1
python3 cmp/export.py > /dev/null
python3 cod.py
python3 dash/sec_riscos.py
(cd out2 && zip -q PDM_Leonida_plantas.zip REN_exclusoes.csv matriz_articulacao.csv validacao.json LICENCAS_DADOS.txt programa_execucao.csv)
