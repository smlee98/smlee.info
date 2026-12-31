"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "../controls/alert"
import { Button } from "../controls/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "../controls/empty-state"
import { Meter } from "../controls/meter"
import { ProgressBar } from "../controls/progress-bar"
import { Skeleton } from "../controls/skeleton"
import { ToastProvider, useToast } from "../controls/toast"
import common from "./article.module.css"
import styles from "./interaction.module.css"

function Bookmarks() {
  const [count, setCount] = useState(1)
  const show = useToast()
  return (
    <div className={styles.bookmarks}>
      <strong>북마크 {count}개</strong>
      <div className={styles.links}>
        <Button
          type="button"
          variant="weak"
          color="success"
          size="sm"
          onClick={(event) => {
            setCount((value) => value + 1)
            show({
              origin: event.currentTarget,
              tone: "success",
              message: "북마크를 추가했어요.",
            })
          }}
        >
          추가
        </Button>
        <Button
          type="button"
          variant="weak"
          color="danger"
          size="sm"
          aria-disabled={!count}
          onClick={(event) => {
            setCount((value) => value - 1)
            show({
              origin: event.currentTarget,
              message: "북마크를 삭제했어요.",
              duration: 6000,
              onUndo: () => setCount((value) => value + 1),
            })
          }}
        >
          삭제
        </Button>
      </div>
    </div>
  )
}

function Reservation() {
  const [waiting, setWaiting] = useState(false)
  return (
    <Alert variant={waiting ? "success" : "info"}>
      <AlertTitle>{waiting ? "대기 신청 완료" : "예약이 찼어요"}</AlertTitle>
      <AlertDescription>
        {waiting ? "자리가 나면 알려드려요." : "취소된 자리가 나면 알려드려요."}
      </AlertDescription>
      <AlertAction>
        <Button
          type="button"
          variant="weak"
          color="dark"
          size="sm"
          onClick={() => setWaiting(!waiting)}
        >
          {waiting ? "신청 취소" : "대기 신청"}
        </Button>
      </AlertAction>
    </Alert>
  )
}

export function FeedbackExamples() {
  const router = useRouter()
  return (
    <>
      <section>
        <h2 id="example">알림과 안내</h2>
        <p>
          <Link className={styles.inlineLink} href="/components/view/toast">
            Toast
          </Link>
          는 짧은 결과를 알려줄 때 써요. 북마크를 연달아 추가하거나 삭제하면
          화면 하단에 알림이 최대 3개까지 포개져요.
        </p>
        <div className={common.demo}>
          <ToastProvider>
            <Bookmarks />
          </ToastProvider>
        </div>
        <p>
          기본 알림은 4초, 실행 취소가 있는 알림은 6초 동안 보여요. 마우스를
          올리거나 키보드 초점을 옮기면 시간이 잠시 멈춰요.
        </p>
        <p>
          <Link className={styles.inlineLink} href="/components/view/alert">
            Alert
          </Link>
          는 계속 읽어야 하는 안내를 관련 내용 옆에 두고 싶을 때 써요. 제목과
          설명을 먼저 쓰고, 바로 할 일이 있을 때만 Action 버튼을 더해요.
        </p>
        <div className={common.demo}>
          <div className={styles.feedback}>
            <Reservation />
          </div>
        </div>
      </section>
      <section>
        <h2 id="progress">진행률과 한도</h2>
        <p>
          <Link
            className={styles.inlineLink}
            href="/components/view/progress-bar"
          >
            Progress Bar
          </Link>
          는 작업이 얼마나 끝났는지 보여줘요. 전체 분량을 모르면 숫자 대신 ‘확인
          중’이라고 표시해요.
        </p>
        <div className={common.demo}>
          <div className={styles.feedback}>
            <ProgressBar label="사진 올리기" value={65} />
          </div>
        </div>
        <p>
          <Link className={styles.inlineLink} href="/components/view/meter">
            Meter
          </Link>
          는 사용량을 한도와 비교해요. 기본 설정에서는 80%부터 한도가
          가까워졌다고 알려요. 100%에 도달하면 남은 양이 없고, 한도를 넘으면
          얼마나 초과했는지 보여줘요.
        </p>
        <div className={common.demo}>
          <div className={styles.feedback}>
            <div className={styles.bookmarks}>
              <span>저장 공간</span>
              <strong>12GB / 10GB</strong>
            </div>
            <Meter value={12} max={10} unit="GB" aria-label="저장 공간" />
            <span className={common.note}>한도를 2GB 초과했어요.</span>
          </div>
        </div>
      </section>
      <section>
        <h2 id="loading">불러오는 중과 빈 상태</h2>
        <p>
          목록을 불러오는 동안에는{" "}
          <Link className={styles.inlineLink} href="/components/view/skeleton">
            Skeleton
          </Link>
          으로 제목과 설명이 들어갈 자리를 표시해요. 조회가 끝나고 결과가 없을
          때는{" "}
          <Link
            className={styles.inlineLink}
            href="/components/view/empty-state"
          >
            Empty State
          </Link>
          로 이유와 다음 행동을 알려줘요.
        </p>
        <div className={common.demo}>
          <div className={styles.compare}>
            <div className={styles.placeholder} role="status">
              <span>검색 중</span>
              <Skeleton style={{ width: "70%", height: "1.25rem" }} />
              <Skeleton style={{ height: "1rem" }} />
              <Skeleton style={{ width: "85%", height: "1rem" }} />
            </div>
            <Empty>
              <EmptyHeader>
                <EmptyTitle>검색 결과가 없어요</EmptyTitle>
                <EmptyDescription>다른 검색어로 찾아보세요.</EmptyDescription>
              </EmptyHeader>
              <Button
                type="button"
                variant="weak"
                size="sm"
                onClick={() => router.push("/components")}
              >
                전체 보기
              </Button>
            </Empty>
          </div>
        </div>
      </section>
    </>
  )
}
