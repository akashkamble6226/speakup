
import {
  CloudUploadOutlined,
  VideoCameraOutlined,
} from '@ant-design/icons'
import { useEffect, useState } from 'react'
import { Alert, message, Progress } from 'antd'
import {
  getCourses,
  getModulesByCourse,
  getLessonsByModule,
  createLessonUploadUrl,
  uploadLessonVideo,
  saveLessonVideoMetadata,
} from '../../services/adminServices'
import type {
  Course,
  Module,
  Lesson,
} from '../../services/adminServices'
import {
  Button,
  Card,
  Col,
  Form,
  Input,
  Row,
  Select,
  Typography,
  Upload,
} from 'antd'
import type { UploadProps } from 'antd'
import AdminLayout from './AdminLayout'

const { Title, Text } = Typography
const { TextArea } = Input
const { Dragger } = Upload

export default function AdminVideos() {
  const [form] = Form.useForm()

  const [courses, setCourses] = useState<Course[]>([])
  const [modules, setModules] = useState<Module[]>([])
  const [lessons, setLessons] = useState<Lesson[]>([])

  const [coursesLoading, setCoursesLoading] = useState(false)
  const [modulesLoading, setModulesLoading] = useState(false)
  const [lessonsLoading, setLessonsLoading] = useState(false)

  const [uploadProgress, setUploadProgress] = useState(0)

  const [uploading, setUploading] = useState(false)

  const [uploadStage, setUploadStage] = useState<
    'uploading' | 'saving' | null
  >(null)

  const [uploadNotificationVisible, setUploadNotificationVisible] =
    useState(false)

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setCoursesLoading(true)

        const data = await getCourses()
        setCourses(data)
      } catch (error) {
        message.error('Unable to load courses')
      } finally {
        setCoursesLoading(false)
      }
    }

    fetchCourses()
  }, [])


  const handleCourseChange = async (courseId: string) => {
    form.setFieldsValue({
      module: undefined,
      lesson: undefined,
    })

    setModules([])
    setLessons([])

    try {
      setModulesLoading(true)

      const data = await getModulesByCourse(courseId)
      setModules(data)
    } catch (error) {
      message.error('Unable to load modules')
    } finally {
      setModulesLoading(false)
    }
  }

  const handleModuleChange = async (moduleId: string) => {
    form.setFieldValue('lesson', undefined)
    setLessons([])

    try {
      setLessonsLoading(true)

      const data = await getLessonsByModule(moduleId)
      setLessons(data)
    } catch (error) {
      message.error('Unable to load lessons')
    } finally {
      setLessonsLoading(false)
    }
  }

  const uploadProps: UploadProps = {
    name: 'video',
    multiple: false,
    accept: 'video/mp4,video/webm',
    beforeUpload: () => false,
    maxCount: 1,
  }


  const handleSubmit = async (values: any) => {

    try {
      setUploading(true)
      setUploadProgress(0)
      setUploadStage('uploading')
      setUploadNotificationVisible(false)

      const selectedFile = values.video?.[0]?.originFileObj

      if (!selectedFile) {
        message.error('Please select a video file')
        return
      }

      const fileExtension = selectedFile.name
        .split('.')
        .pop()
        ?.toLowerCase()

      if (!fileExtension || !['mp4', 'webm'].includes(fileExtension)) {
        message.error('Only MP4 and WebM videos are allowed')
        return
      }

      // Step 1: Generate signed upload URL
      const uploadDetails = await createLessonUploadUrl(
        values.lesson,
        fileExtension,
      )

      // Step 2: Upload video to Supabase Storage
      await uploadLessonVideo(
        uploadDetails.path,
        uploadDetails.token,
        selectedFile,
        setUploadProgress,
      )

      setUploadStage('saving')

      // Step 3: Save video metadata in PostgreSQL
      await saveLessonVideoMetadata(
        values.lesson,
        values.title,
        values.description || '',
        uploadDetails.path,
      )

      setUploadNotificationVisible(true)
      setUploadStage(null)

      message.success('Video uploaded and lesson updated successfully!')

      form.resetFields()

    } catch (error) {
      setUploadStage(null)
      message.error(
        error instanceof Error
          ? error.message
          : 'Unable to upload video',
      )
    } finally {
      setUploading(false)
    }
  }


  return (
    <AdminLayout
      activePage="Videos"
      notification={
        uploadNotificationVisible ? (
          <Alert
            type="success"
            showIcon
            closable
            message="Video uploaded successfully"
            description="The video and lesson details have been saved."
            onClose={() => setUploadNotificationVisible(false)}
            style={{ margin: '16px 24px 0' }}
          />
        ) : null
      }
    >
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        <div style={{ marginBottom: 24 }}>
          <Title level={3}>Video Management</Title>
          <Text type="secondary">
            Upload and manage videos for your learning lessons.
          </Text>
        </div>

        <Card>
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
          >
            <Title level={5}>Lesson details</Title>

            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Form.Item
                  label="Course"
                  name="course"
                  rules={[{ required: true, message: 'Please select a course' }]}
                >
                  <Select
                    placeholder="Select a course"
                    loading={coursesLoading}
                    options={courses.map((course) => ({
                      label: course.title,
                      value: course.id,
                    }))}
                    onChange={handleCourseChange}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} md={12}>
                <Form.Item
                  label="Module"
                  name="module"
                  rules={[{ required: true, message: 'Please select a module' }]}
                >
                  <Select
                    placeholder="Select a module"
                    loading={modulesLoading}
                    disabled={!form.getFieldValue('course')}
                    options={modules.map((module) => ({
                      label: module.title,
                      value: module.id,
                    }))}
                    onChange={handleModuleChange}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item
              label="Lesson"
              name="lesson"
              rules={[{ required: true, message: 'Please select a lesson' }]}
            >
              <Select
                placeholder="Select a lesson"
                loading={lessonsLoading}
                disabled={!form.getFieldValue('module')}
                options={lessons.map((lesson) => ({
                  label: lesson.title,
                  value: lesson.id,
                }))}
              />
            </Form.Item>

            <Form.Item
              label="Video title"
              name="title"
              rules={[{ required: true, message: 'Please enter a video title' }]}
            >
              <Input placeholder="e.g. Introduce Yourself - Lesson 1" />
            </Form.Item>

            <Form.Item
              label="Description"
              name="description"
            >
              <TextArea
                rows={3}
                placeholder="What will students learn in this video?"
              />
            </Form.Item>

            <Title level={5}>Video file</Title>

            <Form.Item
              name="video"
              valuePropName="fileList"
              getValueFromEvent={(event) => event?.fileList}
              rules={[{ required: true, message: 'Please select a video' }]}
            >
              <Dragger {...uploadProps}>
                <p>
                  <CloudUploadOutlined
                    style={{ fontSize: 36, color: '#285c50' }}
                  />
                </p>
                <p>Click or drag a video file to this area</p>
                <p style={{ color: '#8c8c8c' }}>
                  MP4 or WebM format
                </p>
              </Dragger>
            </Form.Item>

            {uploading && (
              <Form.Item label="Upload progress">
                <div>
                  <Progress
                    percent={uploadProgress}
                    status="active"
                  />

                  <Typography.Text type="secondary">
                    {uploadStage === 'uploading'
                      ? 'Uploading video...'
                      : 'Saving lesson details...'}
                  </Typography.Text>
                </div>
              </Form.Item>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
              <Button onClick={() => form.resetFields()}>
                Reset
              </Button>

              <Button
                type="primary"
                htmlType="submit"
                icon={<VideoCameraOutlined />}
                loading={uploading}
              >
                Save Video
              </Button>
            </div>
          </Form>
        </Card>
      </div>
    </AdminLayout>
  )
}
