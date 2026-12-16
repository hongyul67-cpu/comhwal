/* 교사 카드와 같은 원고에 고유 주소를 부여합니다. 별도 실습은 응용 자료로 구별합니다. */
(() => {
  const kind = document.currentScript.dataset.course;
  const home = 'https://hongyul67-cpu.github.io/';
  const roots=['comhwal','comhwal-excel','comhwal-access'];
  const pages=['concept-case','prod-tally','query-lab'];
  const names=['필기 사례','생산일보 집계','생산 기록 조회'];
  const files=['concept-case_v2.xlsx','prod-tally.xlsx','query-source.xlsx'];
  const weekNames=["입력 형식별 오답 조건표", "상대·절대 참조 비교 통합문서", "정렬·필터 혼동 수정표", "키 선택 근거 카드", "행별 금액 수식 파일", "코드 조회 통합문서", "양품 수량·검산 셀", "세 경계값 판정표", "두 조건 집계 파일", "수정 전후 집계 통합문서", "원자료를 불러온 데이터베이스", "조건 질의와 전표 대조표", "기간 조건 질의문", "그룹 질의와 집계 차이 메모", "연결 질의 결과표", "최종 질의 파일과 검산 결과표", "독립 질의 파일과 인계 설명"];
  const practical=[
    [/IFERROR|SUMIFS|COUNTIFS|AVERAGEIFS/i,'09-ifs'],[/배열/,'07-array'],[/날짜|시간|재무/,'08-date'],[/문자열|글자를/,'05-text'],
    [/순위|통계|RANK/,'02-stat'],[/표에서 찾아|찾기 · 참조|VLOOKUP/,'04-lookup'],[/조건이 붙은|조건부 함수|집계|SUMIF/,'03-cond'],
    [/데이터베이스 함수|DSUM/,'10-db'],[/IF|논리/,'01-logic']
  ];
  const extras = {
    concept:{31:['입력 문장','생산일보 요약','사실 대조'],32:['초안','원자료','확인할 대목'],33:['현장 센서','통신망','분석 화면']},
    excel:{2:['텍스트 파일','열 구분','시트'],4:['검사값','조건식','표시 색'],5:['인쇄 영역','미리 보기','보호 범위'],7:['입력값 5','형식 000','형식 ###'],8:['기준일','표시 형식','요일'],9:['검사값','기준 이상','기준 미만'],10:['8 · 12 · 5','큰 값부터','순위 비교'],11:['설비 A · 8','설비 B · 12','설비 A · 5'],12:['품번','기준표','단가'],13:['P-104','구분 문자','일련번호'],14:['시작일','기간','종료일'],15:['원본 표','조건 표','집계 필드'],17:['입력값','사용자 함수','반환값'],19:['정렬','구분 경계','소계'],20:['행 · 설비','열 · 날짜','값 · 수량'],22:['변경할 값','예상 결과','대조표'],23:['작업 순서','기록','재실행'],24:['매크로 이름','단축키','실행'],25:['생산량','불량률','두 축'],27:['입력 폼','추가 위치','시트']},
    access:{3:['필드','레코드','테이블'],4:['제품 코드','수량','작업일'],5:['필수 여부','기본값','유효성 검사'],6:['전화번호','입력 자리','구분 기호'],7:['목록','표시 열','저장 값'],8:['주문번호','한 건','중복 확인'],9:['설비 코드','연결 필드','생산 기록'],10:['시트','열 이름','자료형'],11:['원본 복사','대상 확인','변경 결과'],13:['기록 전체','조건','대상 행'],14:['A반','B반','반별 수량'],15:['자료','질의 형태','결과표'],16:['날짜','추출','월'],17:['필드','도메인','조건'],18:['원본','폼','입력'],19:['텍스트 상자','원본 필드','표시 값'],20:['첫 칸','다음 칸','마지막 칸'],21:['기본 폼','연결 키','하위 폼'],23:['그룹 머리','본문','그룹 바닥'],24:['첫 페이지','둘째 페이지','전체 쪽수'],25:['단추','이벤트','실행'],27:['목록 원본','검색어','일치 행'],28:['자료 열기','읽기','닫기']},
    exam:{2:['첫 풀이','표시한 문제','최종 확인'],3:['프로그램','주기억장치','중앙처리장치'],5:['문자','비트열','검사 비트'],6:['명령','제어','연산'],8:['작업 중','요청','작업 복귀'],9:['원시 코드','번역','실행'],10:['사용자','운영체제','장치'],11:['요청','통신 규칙','응답'],12:['원본','저장','접근 권한'],13:['입력','편집','표시'],15:['조건','함수','결과'],16:['원본 표','정렬 기준','요약'],17:['목표값','바꿀 값','검산'],18:['데이터','차트','인쇄 영역'],19:['사용자','관리 시스템','데이터'],22:['열 이름','자료형','저장 값'],23:['조회 필드','원본 표','조건'],24:['자료','폼','보고서']}
  };
  function chart(a) {
    return '<svg viewBox="0 0 516 96" style="background:white;border-radius:10px;width:100%;max-width:660px;display:block;margin:auto" role="img" aria-label="'+a.join(' · ')+'">'+a.map((t,i)=>'<rect x="'+(10+i*173)+'" y="16" rx="8" width="150" height="62" fill="'+['#E2F0FC','#FCEED7','#CDEFE6'][i]+'" stroke="#43637b"/><text x="'+(85+i*173)+'" y="54" text-anchor="middle" font-size="17" fill="#123444" font-weight="700">'+t+'</text>').join('')+'</svg>';
  }
  const deck=window.LESSON || [];
  deck.forEach((s,j) => {
    const i=j+1;
    s.materialId='cs1-'+kind+'-'+i;
    if (!s.fig && !s.svg && !s.pic && extras[kind]?.[i]) s.svg=chart(extras[kind][i]);
    const t=s.t;
    let unit=kind==='access'||/데이터베이스|액세스|3과목/.test(s.u)?2:kind==='excel'||/스프레드시트|2과목/.test(s.u)?1:0;
    if(kind==='concept' && [48,49,50].includes(i)) unit=i===50?2:1;
    const week = (kind==='concept' && ({7:2,10:1,11:3,16:4,35:1,36:1,40:3})[i])||
      (unit===2 ? (/기본키|테이블|가져오기|개체|데이터 형식/.test(t)?11:/조건|WHERE|마스크/.test(t)?13:/집계|그룹|계산/.test(t)?14:/관계|하위 폼|무결성/.test(t)?15:/보고서|정렬|폼/.test(t)?16:/실행|특별|매크로|이벤트/.test(t)?17:12):
       unit===1?(/찾|참조/.test(t)?6:/부분합|피벗|정렬|조건이 붙은/.test(t)?7:/IF|판정|조건부 서식/.test(t)?8:/배열|조건|고급 필터/.test(t)?9:/분석|오류|매크로|프로시저|차트/.test(t)?10:5):1);
    const g=week<=4?0:week<=10?1:2;
    const targets=[];
    const add=(label,url)=>targets.push({label:'응용 · '+label,url});
    if(s.go && /^https:\/\//.test(s.go[1]))add(s.go[0].replace(/<[^>]+>/g,''),s.go[1]);
    const dir=home+roots[g]+'/';
    const w='w'+String(week).padStart(2,'0');
    add(week+'주 '+weekNames[week-1],dir+'handout/'+w+'.html');
    add('시범과 짝 실습',dir+'handout/class-'+w+'.html#practice');
    add(names[g]+' 보충지',dir+'handout/m'+(g+1)+'-plus.html');
    add(names[g]+' 설명 장',dir+pages[g]+'.html?w='+week+'#slides');
    add('실습 파일 과제',dir+pages[g]+'.html?w='+week+'#assignment');
    add(names[g]+' 원본 엑셀',dir+'files/'+files[g]);
    if(unit===1) {
      const k=practical.find(([re])=>re.test(t));
      if(k)add('함수 예제 파일',home+'comhwal-excel/files/fx/g1-fx-'+k[1]+'.xlsx');
      add('단원별 예제 파일 고르기',home+'comhwal-excel/excel-files.html');
    }
    if(g===2)add('직접 작성할 질의 시작 파일',dir+'files/'+w+'-start.txt');
    if(unit===0)add('컴퓨터 일반·필기 모의고사',home+'comhwal-cbt/');
    s.materials=targets;
  });
  const q=new URLSearchParams(location.search);
  if(!q.has('bp-slide')&&!q.has('bp-sheet'))return;
  const enter=()=>{
    if(kind==='concept' && typeof openBoard==='function'){openBoard();return true}
    const el=document.querySelector(kind==='exam'?'[data-ch="slides"]':'#openBoard');
    if(!el||!el.getClientRects().length)return false;
    el.click();return true;
  };
  function start(){
    if(enter())return;
    const obs=new MutationObserver(()=>{if(enter())obs.disconnect()});
    obs.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','class','style']});
    window.addEventListener('pagehide',()=>obs.disconnect(),{once:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();