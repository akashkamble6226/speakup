import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { StarFilled, StarOutlined, UploadOutlined } from '@ant-design/icons'
import { Avatar, Button, Card, Tag } from 'antd'
import { Link } from 'react-router-dom'
import StudentLayout from '../../layouts/student/StudentLayout'
import { introduceYourself } from '../../data/introduceYourself'
import './IntroduceYourselfPage.css'

function VideoUploadPanel() {
  const inputRef = useRef<HTMLInputElement>(null)
  const previewUrlRef = useRef('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    }
  }, [])

  function selectVideo(file: File | null) {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    previewUrlRef.current = file ? URL.createObjectURL(file) : ''
    setPreviewUrl(previewUrlRef.current)
    setSelectedFile(file)
  }

  function openFilePicker() {
    if (!inputRef.current) return
    inputRef.current.value = ''
    inputRef.current.click()
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    setError('')

    if (file && !file.type.startsWith('video/')) {
      selectVideo(null)
      setError('Choose a video file to continue.')
      event.target.value = ''
      return
    }

    selectVideo(file ?? null)
  }

  return (
    <Card className="lesson-panel upload-panel" variant="outlined">
      <div className="panel-heading">
        <h2>Your assignment video</h2>
        <Tag className={`submission-tag ${selectedFile ? 'is-ready' : ''}`}>
          {selectedFile ? 'Video selected' : 'Video needed'}
        </Tag>
      </div>

      <div className={`video-upload-space ${selectedFile ? 'has-video' : ''}`}>
        {previewUrl ? (
          <video className="local-video-preview" src={previewUrl} controls aria-label="Selected assignment video preview" />
        ) : (
          <div className="upload-empty-state">
            <span className="upload-symbol" aria-hidden="true"><UploadOutlined /></span>
            <p className="upload-title">Your video will appear here</p>
            <p className="upload-help">Choose a video from your device</p>
            <Button className="upload-button" type="primary" icon={<UploadOutlined />} onClick={openFilePicker}>
              Upload video
            </Button>
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        className="video-file-input"
        type="file"
        accept="video/*"
        aria-label="Choose an assignment video"
        onChange={handleFileChange}
      />

      {selectedFile && (
        <div className="selected-video-row">
          <p title={selectedFile.name}><strong>Selected:</strong> {selectedFile.name}</p>
          <Button type="link" onClick={openFilePicker}>Change video</Button>
        </div>
      )}
      {error && <p className="upload-error" role="alert">{error}</p>}

      <div className="task-prompt">
        <strong>{introduceYourself.instructions[0]}</strong>
        <ol>
          {introduceYourself.instructions.slice(1).map((instruction) => <li key={instruction}>{instruction}</li>)}
        </ol>
      </div>
    </Card>
  )
}

function RecordedLessonPanel() {
  return (
    <section className="recorded-lesson-section" aria-label="Recorded lesson video">
      <div className="recorded-video-frame">
        <span className="recorded-video-owner">{introduceYourself.recordedVideo.uploadedBy}</span>
        <span className="recorded-video-play" aria-hidden="true" />
        <p>{introduceYourself.recordedVideo.title}</p>
      </div>
    </section>
  )
}

function CommentsPanel() {
  return (
    <Card className="lesson-panel comments-panel" variant="outlined">
      <h2 className="comments-heading">Comments</h2>
      <div className="rating-summary" aria-label={`Rating ${introduceYourself.rating} out of 5`}>
        <span className="rating-stars" aria-hidden="true">
          <StarFilled /><StarFilled /><StarFilled /><StarFilled /><StarOutlined />
        </span>
        <strong>{introduceYourself.rating}</strong>
      </div>

      <div className="teacher-comments">
        {introduceYourself.comments.map((comment) => (
          <article className="teacher-comment" key={comment.name}>
            <Avatar className={`comment-avatar avatar-${comment.avatarColor}`}>{comment.initials}</Avatar>
            <div className="comment-copy">
              <h3>{comment.name}</h3>
              <p>Strength: {comment.strength}</p>
              <p>Improve: {comment.improve}</p>
            </div>
          </article>
        ))}
      </div>
    </Card>
  )
}

export default function IntroduceYourselfPage() {
  return (
    <StudentLayout>
      <main className="lesson-content">
        <RecordedLessonPanel />
        <div className="lesson-page-heading">
          <div className="lesson-breadcrumb"><Link to="/my-batch">My Batch</Link><span aria-hidden="true">/</span><span>{introduceYourself.title}</span></div>
          <div className="lesson-title-row">
            <h1>{introduceYourself.title}</h1>
            <Tag className="level-tag">{introduceYourself.level}</Tag>
            <Tag className="assignment-tag">Your assignment</Tag>
            <Tag className="due-tag">{introduceYourself.due}</Tag>
          </div>
        </div>

        <section className="lesson-workspace" aria-label="Assignment video and comments">
          <VideoUploadPanel />
          <CommentsPanel />
        </section>
      </main>
    </StudentLayout>
  )
}
