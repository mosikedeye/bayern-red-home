import json
from pathlib import Path
root=Path(__file__).resolve().parent.parent/'dist'
files={'playerArchive':'player-history.json','officialMatchArchive':'match-details.json','goalArchive':'goal-events.json','providerTeamCodes':'live-team-map.json','clubCareers':'player-clubs.json'}
(root/'feature-data.js').write_text(''.join('const '+n+'='+json.dumps(json.loads((root/p).read_text()),ensure_ascii=False,separators=(',',':'))+';\n' for n,p in files.items()))
