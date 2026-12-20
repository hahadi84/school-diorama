#!/usr/bin/env python3
"""Prepare or review a local school survey. Reads observations, never fetches imagery."""
from __future__ import annotations
import argparse
import json
import math
import sys
from pathlib import Path
from urllib.parse import urlsplit

def require(test, message):
    if not test:
        raise ValueError(message)

def clean(value):
    require(isinstance(value, str), '문자열을 입력하세요.')
    return value.strip()

def link(value):
    url = clean(value).rstrip('\\')
    if url.startswith(('naver.me/', 'map.naver.com/', 'm.map.naver.com/')):
        url = 'https://' + url
    u = urlsplit(url)
    host = (u.hostname or '').lower()
    require(u.scheme in ('https', 'http') and not u.username and not u.password
            and not any(ch.isspace() for ch in url)
            and (host in ('naver.me', 'map.naver.com', 'place.naver.com')
                 or host.endswith(('.map.naver.com', '.place.naver.com'))),
            '네이버 지도나 네이버 장소의 공유 주소를 넣으세요.')
    return url

def start(url):
    url = link(url)
    return dict(link=url, school='', address='', views=[
        dict(kind=k, status='pending', source=url, point='', date='', observed='', limits='')
        for k in ('satellite', 'street')], gaps=[], plan=None)

def positive(x):
    return type(x) in (int, float) and math.isfinite(x) and x > 0

def point(v):
    require(isinstance(v, list) and len(v)==2 and
            all(type(n) in (int,float) and math.isfinite(n) for n in v),
            '화면의 점을 [가로px, 세로px]로 입력하세요.')
    return complex(*v)

def project(plan):
    # Image coordinates go right/down. Rotating the +X reference onto the
    # horizontal axis retains handedness. Height is separate from the image.
    require(isinstance(plan,dict), 'plan에 평면 정보를 입력하거나 null로 두세요.')
    px, metres = plan['scalePx'], plan['scaleM']
    require(positive(px) and positive(metres) and clean(plan['basis']), '축척과 산정 근거가 필요합니다.')
    o = point(plan['origin'])
    axis = point(plan['axisX']) - o
    require(abs(axis)>0, '원점과 +X 방향점이 같습니다.')
    factor = metres / px
    rotation = axis.conjugate() / abs(axis)
    points = plan['points']
    require(isinstance(points,dict) and points, '이름이 있는 기준점을 입력하세요.')
    coords = {clean(k):(point(v)-o)*rotation*factor for k,v in points.items()}
    require('' not in coords and len(coords)==len(points), '점 이름이 비었거나 겹칩니다.')
    values = list(coords.values())
    base = max(values, key=lambda a: abs(a-values[0]))-values[0]
    spread = any(abs(((p-values[0])*base.conjugate()).imag)>1e-8 for p in values)
    checks = []
    for a,b,expected in plan.get('checks',[]):
        require(a in coords and b in coords and a!=b and positive(expected), '검산할 두 점과 거리를 확인하세요.')
        measured = abs(coords[a]-coords[b])
        checks.append(dict(pair=[a,b], expectedM=expected, modelM=round(measured,3),
                           differenceM=round(measured-expected,3)))
    return dict(metresPerPixel=factor, basis=plan['basis'],
                clockwiseXDegrees=round(math.degrees(math.atan2(axis.imag,axis.real)),4),
                pointsXZ={k:[round(v.real,3),round(v.imag,3)] for k,v in coords.items()},
                checks=checks, warnings=([] if spread else ['한 직선에 놓이지 않는 기준점 3곳을 확보하세요.'])
                + ([] if checks else ['별도 거리와 교차 검산하지 않았습니다.']))

def review(data):
    url = link(data['link'])
    school, address = clean(data['school']),clean(data['address'])
    require(isinstance(data['views'],list) and isinstance(data['gaps'],list), 'views, gaps는 배열입니다.')
    counts = {'satellite':0,'street':0,'other':0}
    attempts = set()
    todo, unresolved, questions, estimated, resolved, limits = [], [], [], [], [], []
    if not school or not address:
        todo.append('학교명과 주소를 먼저 대조하세요.')
    for view in data['views']:
        kind,status = view['kind'],view['status']
        require(kind in counts and status in ('pending','seen','partial','blocked'),
                '잘못된 관찰 유형 또는 상태입니다.')
        label = kind+' '+clean(view['point'])
        if status=='pending':
            todo.append(label.strip()+' 조사 필요')
            continue
        attempts.add(kind)
        require(clean(view['source']), label+' 출처가 없습니다.')
        if status in ('partial','blocked'):
            require(clean(view['limits']), label+' 가린 부분이나 접근 실패 이유를 적으세요.')
            limits.append(label+' — '+view['limits'])
        if status=='blocked':
            require(not clean(view.get('observed','')), label+' 접근 실패를 관찰로 기록할 수 없습니다.')
            continue
        require(clean(view['point']) and clean(view['observed']), label+' 촬영점·방향과 관찰한 형태를 적으세요.')
        if not clean(view.get('date','')):
            limits.append(label+' 촬영 연월 미확인')
        counts[kind]+=1
    for k in ('satellite','street'):
        if k not in attempts and not any(v['kind']==k for v in data['views']):
            todo.append(k+' 조사 기록 필요')
        if not counts[k]:
            limits.append(k+' 직접 관찰 기록 없음')
    # Group repeated issues by a stable ID. An answer anywhere in the log
    # supersedes the same open question, including an explicit "모름".
    answers, asked = set(), set()
    current = {}
    for gap in data['gaps']:
        key = clean(gap['id'])
        require(key and gap['impact'] in ('identity','core','detail'), '남은 쟁점의 id와 impact를 확인하세요.')
        current[key]=gap
        if clean(gap.get('answer','')):
            answers.add(key)
        if gap.get('asked') is True:
            asked.add(key)
    identity_open = any(g['impact']=='identity' and k not in answers for k,g in current.items())
    survey_incomplete = (identity_open or not school or not address or not {'satellite','street'}<=attempts
                         or any(v['status']=='pending' for v in data['views']))
    for key,gap in current.items():
        if key in answers:
            resolved.append(key)
        elif gap['impact']=='detail':
            estimated.append(key)
        elif key in asked:
            unresolved.append(key)
        elif not clean(gap.get('tried','')) or not clean(gap.get('question','')):
            todo.append(key+' 대체 근거·질문 필요')
        elif gap['impact']=='core' and survey_incomplete:
            unresolved.append(key)
        else:
            questions.append(gap['question'].strip())
    return dict(link=url, school=school, address=address, recordedViews=counts, limits=limits,
                investigate=todo, ask=list(dict.fromkeys(questions)), deferred=unresolved,
                estimate=estimated, answered=resolved, plan=project(data['plan']) if data.get('plan') is not None else None)

def unique(pairs):
    result={}
    for k,v in pairs:
        require(k not in result, '중복된 JSON 키 — '+k)
        result[k]=v
    return result

if __name__ == '__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    args=parser.add_mutually_exclusive_group(required=True)
    args.add_argument('--init', metavar='NAVER_URL')
    args.add_argument('survey', type=Path, nargs='?')
    parser.add_argument('--out', type=Path, help='Create a new UTF-8 JSON file')
    a=parser.parse_args()
    try:
        data=start(a.init) if a.init is not None else review(json.loads(
            a.survey.read_text(encoding='utf-8-sig'), object_pairs_hook=unique))
        text=json.dumps(data, ensure_ascii=False, indent=2, allow_nan=False)+'\n'
        if a.out:
            with a.out.open('x', encoding='utf-8') as f:
                f.write(text)
        else:
            sys.stdout.buffer.write(text.encode('utf-8'))
    except (ValueError, OSError, KeyError, TypeError, OverflowError) as exc:
        parser.exit(1,f'입력 확인 — {exc}\n')
