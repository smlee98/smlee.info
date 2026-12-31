"use client"

import { useState } from "react"

import { EditProfileFlow } from "@/features/smlee/blocks/block-edit-profile"

export default function Example({ sample }: { sample: string }) {
  const [profile, setProfile] = useState({
    name: "한별",
    bio: "빛을 모아 사진을 찍어요.",
    photo:
      "data:image/svg+xml," +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="#88c4e6"/><circle cx="64" cy="30" r="13" fill="#fff2cb"/><path d="M0 44L16 32 38 43 56 36 82 54 96 50V96H0Z" fill="#5689ac"/><path d="M0 61L24 43 49 54 66 51 96 65V96H0Z" fill="#24466c"/><path d="M0 68H96V96H0Z" fill="#246da0"/><path d="M52 68H72L69 71H58ZM48 75H75L72 77H50ZM55 82H66L70 84H52Z" fill="#ffe2a6"/><path d="M42 39L42 71H25ZM45 48V71H57Z" fill="#fff7db"/><path d="M22 72H59L52 77H32Z" fill="#274764"/></svg>'
      ),
    visible: ["photo", "bio"],
  })
  const [notice, setNotice] = useState("")
  return (
    <div className="smlee-block-edit-profile-example">
      <EditProfileFlow
        profile={profile}
        onSave={async (draft) => {
          setProfile(draft)
          setNotice("저장한 이름은 " + draft.name + "이에요.")
        }}
        onCancel={() => setNotice("저장된 프로필로 돌아왔어요.")}
      />
      {sample !== "block-edit-profile" && (
        <p>
          {sample === "block-public-profile"
            ? "공개 항목을 바꾸고 미리보기를 확인해 보세요."
            : sample === "block-profile-photo"
              ? "사진을 고른 뒤 원하는 부분을 잘라 보세요."
              : "이름과 소개를 수정하고 저장하거나 취소해 보세요."}
        </p>
      )}
      {notice && <p className="smlee-caption">{notice}</p>}
    </div>
  )
}
