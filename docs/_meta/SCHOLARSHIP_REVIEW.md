# 기본·심화과정 장학 심사

## 배포 순서

1. Supabase에 `20261218150000_program_scholarship_review.sql`을 적용한다. 기존 신청·납부액·발송 이력은 변경하지 않는다.
2. `notify-program-application`과 `submit-application`을 같은 버전으로 배포한다. 접수 함수보다 심사 함수를 먼저 갱신한다.
3. 홈페이지 PR #300은 별도 배포한다. 구형 사역자 표시는 신청 의사를 확인하기 전까지 보류한다.

## 담당자 결정

기존 코치 화면의 등록 안내 버튼만으로는 승인할 수 없다. 활성 헤드 코치의 인증된 Supabase 세션에서 운영자 알림의 신청 ID와 신청 유형을 확인한 후 다음 형식으로 호출한다. 실제 결정이 저장되고 정원 확보 시 신청자에게 메일이 발송된다.

```js
const { data, error } = await supabaseClient.functions.invoke('notify-program-application', {
  body: {
    application_id: applicationId,
    event: 'registration',
    scholarship_decision: 'ministry_half'
  }
})
```

| scholarship_decision | 사용 조건 |
| --- | --- |
| ministry_half | 사역자 반액 장학 신청을 승인할 때 |
| verified_ministry_half | 구형 사역자 표시만 있는 경우 별도로 장학 신청을 받고 승인할 때 |
| financial_half | 재정 지원 신청에 반액을 승인할 때 |
| financial_full | 재정 지원 신청에 전액을 승인할 때 |
| declined | 장학금을 승인하지 않고 접수 시점 일반 요금을 안내할 때 |

- 승인된 장학금은 정가 기준이며 일반 할인과 합산하지 않는다. 기본과정 미승인 시 최초 접수 시점의 얼리버드와 부부 할인 중 하나만 적용한다.
- 심사 대기 중에는 금액이 비어 있고 입금 안내와 등록 확정이 차단된다. 결정은 심사자와 시각을 포함해 한 번만 저장된다. 금액과 상태를 직접 바꿔 결정을 대신하지 않는다.
- 결정과 수강 등록은 별개다. 정원 대기 시에는 결과 메일이 아직 발송되지 않는다. 자리가 나면 같은 신청에 결정 필드를 빼고 등록 안내를 재시도한다. 이미 저장한 결정을 사용한다.
- 전액 장학의 경우 추가 납부 없이 담당자가 등록을 확정한다. 기존 정원 예약 상태는 payment_pending이며 납부액은 0이다.
- 기존에 금액을 안내했거나 발송 결과가 불확실한 건은 발송 기록과 실제 수납 상황을 대조한다. 임의로 발송 시각을 지우거나 승인 결정을 덮어쓰지 않는다.
