#!/usr/bin/env python3
"""Export the school diorama skill, its standalone brief or a verified full example."""
from __future__ import annotations
import argparse
from io import BytesIO
from pathlib import Path
import subprocess
from zipfile import ZipFile, ZIP_DEFLATED

SKILL = Path(__file__).resolve().parent.parent
GENERAL = ('references/naver-map.md', 'references/production.md')
REFS = (*GENERAL, 'references/verification.md', 'references/yulgok.md')
GUIDES = ('SKILL.md', 'agents/openai.yaml', *REFS,
          'scripts/survey.py', 'scripts/check-yulgok.mjs', 'scripts/export-handoff.py')
MODULES = ('boundary camera commute green levels life main model neighborhood '
           'rear school stairs terrain town ui weather yard').split()
SOURCE = ('README.md', 'terrain.md', 'package.json', 'package-lock.json',
          'build.mjs', 'verify.mjs', 'verify-commute.mjs', 'src/index.html',
          'src/style.css', *(f'src/{name}.js' for name in MODULES), 'dist/index.html')

INTRO = """# 네이버 지도 링크로 만드는 학교 3D 디오라마

이 문서를 적용한 대화에서 사용자가 학교의 네이버 지도 링크만 보내면 그 학교의 사계절 인터랙티브 웹 디오라마를 제작한다. 별도 요청이 있으면 그 범위를 우선한다. 아래 조사는 AI가 직접 수행한다. 자료를 먼저 요구하거나 제작 계획만 설명하고 끝내지 않는다.

## 다른 AI에서 시작하기

이 문서를 프로젝트 지침이나 첨부 파일로 한 번 제공한다. 해당 대화에 새 학교의 네이버 공유 링크를 붙여 넣는다. 문서를 자동으로 읽지 않는 도구에는 첫 요청에 다음 안내를 덧붙인다.

> 이 지침을 적용해 네이버 위성지도와 거리뷰를 직접 대조하고 율곡초 형식으로 만들어 줘. 다른 시점과 공개 자료를 찾아봐도 구조나 동선을 판단하기 어려운 부분만 묶어 물어봐 줘. 편집 소스와 바로 열리는 HTML, 검증 결과를 전달해 줘.

지도 조작과 이미지 판독이 가능한 환경에서 직접 조사를 수행한다. 텍스트 검색만 가능하면 실제로 본 자료를 구분하고 아래 보완 절차를 따른다. 코드 실행이나 화면 검사가 불가능한 항목은 명시한다. 한 학교에서 확인한 고유 수치를 다른 학교에 복사하지 않는다.
"""

START = """## 전체 패키지를 받은 경우

새 학교를 만들 때는 아래의 지도 조사와 제작 기준, 검증 절차의 공통 항목을 적용한다. `yulgok-seasons/`의 율곡초 15판은 조작과 묘사 수준의 실행 예시다. 별도 폴더에 새 작품을 만들고 새 학교의 출처·검사·시점을 설정한다. 지도 사진은 다시 직접 확인한다.

기존 율곡초를 수정할 때는 문서 끝의 15판 기준표, 원본 소스와 최신 사용자 정정을 먼저 대조한다. 요청 구간만 수정하고 같은 시점의 전후 화면과 빌드·동선 검사 결과를 보고한다.

## 처음 열어 볼 파일

|목적|압축본 안 위치|
|---|---|
|네이버 지도에서 시작|`school-diorama/references/naver-map.md`|
|관찰 기록과 평면 좌표 도구|`school-diorama/scripts/survey.py`|
|기존 율곡초 바로 실행|WebGL 2 브라우저로 `yulgok-seasons/dist/index.html` 열기|
|현재 기준과 근거|`yulgok-seasons/README.md`, `yulgok-seasons/terrain.md`|
|지형·도로·배치 수정|`yulgok-seasons/src/levels.js`에서 시작|
|코드 검사|아래 ‘검증과 전달’의 Node.js 명령 사용|
|스킬 지원 도구|`school-diorama/SKILL.md`와 그 하위 폴더를 함께 유지|

압축본에 계정 연결 설정, 이전 배포 정보, 의존성 설치 폴더, 원본 거리뷰 사진은 포함하지 않는다. 다른 학교를 만들 때는 ‘실제 장소를 사계절 웹 디오라마로 만드는 기준’을 참고하고, 지형·건물·동선 수치와 검사 기준을 새 장소에 맞춘다.
"""

def collect(base: Path, names: tuple[str, ...]) -> dict[str, bytes]:
    files = {}
    for name in names:
        path = base / name
        if path.resolve() != path or not path.is_file():
            raise ValueError(f'일반 파일과 위치를 확인하세요 — {name}')
        files[name] = path.read_bytes()
    return files

def guide(guides: dict[str, bytes], full: bool) -> bytes:
    sections = [INTRO]
    if full:
        sections.append(START)
    sections.extend(guides[ref].decode('utf-8') for ref in (REFS if full else GENERAL))
    return ('\n\n'.join(s.strip() for s in sections)+'\n').encode('utf-8')

def export(root: Path | None, out: Path, mode: str) -> None:
    suffix = '.md' if mode=='brief' else '.zip'
    if out.suffix.lower()!=suffix or out.exists():
        raise ValueError('기존 파일과 겹치지 않는 새 이름을 지정하세요 — '+suffix)
    guides = collect(SKILL, GUIDES)
    if mode=='brief':
        data = guide(guides, False)
        with out.open('xb') as stream:
            stream.write(data)
        print(f'PASS • 다른 AI용 지침 — {out}')
        return
    files = {'school-diorama/'+name:data for name,data in guides.items()}
    if mode=='skill':
        pack(files, out)
        return
    if root is None:
        raise ValueError('전체 패키지에는 율곡초 프로젝트가 필요합니다.')
    if not (root / 'src').is_dir():
        raise ValueError('yulgok-seasons 폴더를 지정하세요.')
    extra = sorted(p.name for p in (root / 'src').iterdir()
                   if not p.name.startswith('.') and f'src/{p.name}' not in SOURCE)
    if extra:
        raise ValueError('인계 전 새 소스 포함 여부를 확인하세요 — '+', '.join(extra))
    source = collect(root, SOURCE)
    subprocess.run(['node', str(SKILL / 'scripts/check-yulgok.mjs'), str(root)], check=True)
    if source != collect(root, SOURCE):
        raise ValueError('검사 중 파일이 바뀌었습니다. 최신 사본으로 다시 실행하세요.')
    files = {'START_HERE.md': guide(guides, True), **files}
    files.update({'yulgok-seasons/'+name:data for name,data in source.items()})
    pack(files, out)

def pack(files: dict[str, bytes], out: Path) -> None:
    blob = BytesIO()
    with ZipFile(blob, 'w', compression=ZIP_DEFLATED, compresslevel=9) as archive:
        for name, data in files.items():
            archive.writestr(name, data)
    with ZipFile(blob, 'r') as archive:
        if archive.testzip() or set(archive.namelist()) != set(files):
            raise ValueError('압축본 검증에 실패했습니다.')
        for name, data in files.items():
            if archive.read(name) != data:
                raise ValueError('파일 대조에 실패했습니다 — '+name)
    with out.open('xb') as stream:
        stream.write(blob.getvalue())
    print(f'PASS • {len(files)}개 파일 인계본 — {out}')

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group()
    group.add_argument('--skill-only', dest='mode', action='store_const', const='skill')
    group.add_argument('--brief-only', dest='mode', action='store_const', const='brief')
    parser.add_argument('project', type=Path, nargs='?')
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    if args.mode and args.project:
        parser.error('지침 또는 스킬만 만들 때는 출력 경로 하나만 지정하세요.')
    try:
        export(args.project.resolve() if args.project else None,
               args.output.resolve(), args.mode or 'full')
    except (ValueError, OSError, subprocess.CalledProcessError) as error:
        parser.exit(1, f'FAIL • {error}\n')
