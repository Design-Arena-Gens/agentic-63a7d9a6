'use client'

import { useState } from 'react'
import { format } from 'date-fns'

interface Video {
  id: string
  title: string
  script: string
  status: 'generating' | 'ready' | 'scheduled' | 'published'
  createdAt: Date
  scheduledFor?: Date
}

export default function Home() {
  const [videos, setVideos] = useState<Video[]>([])
  const [topic, setTopic] = useState('')
  const [niche, setNiche] = useState('motivational')
  const [loading, setLoading] = useState(false)
  const [apiKey, setApiKey] = useState('')
  const [autoSchedule, setAutoSchedule] = useState(false)

  const generateVideo = async () => {
    if (!topic.trim()) {
      alert('Please enter a topic')
      return
    }

    setLoading(true)
    const videoId = Date.now().toString()

    const newVideo: Video = {
      id: videoId,
      title: topic,
      script: '',
      status: 'generating',
      createdAt: new Date(),
    }

    setVideos(prev => [newVideo, ...prev])

    try {
      const response = await fetch('/api/generate-script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, niche, apiKey }),
      })

      const data = await response.json()

      if (data.success) {
        setVideos(prev => prev.map(v =>
          v.id === videoId
            ? {
                ...v,
                script: data.script,
                status: autoSchedule ? 'scheduled' : 'ready',
                scheduledFor: autoSchedule ? new Date(Date.now() + 3600000) : undefined
              }
            : v
        ))
      } else {
        throw new Error(data.error)
      }
    } catch (error) {
      alert('Error generating video: ' + (error as Error).message)
      setVideos(prev => prev.filter(v => v.id !== videoId))
    } finally {
      setLoading(false)
      setTopic('')
    }
  }

  const generateBulk = async () => {
    const topics = [
      'The Power of Consistency',
      'Overcome Your Fears',
      'Success Mindset',
      'Daily Discipline',
      'Never Give Up'
    ]

    for (const t of topics) {
      setTopic(t)
      await generateVideo()
      await new Promise(resolve => setTimeout(resolve, 2000))
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-black text-white">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              AI Shorts Channel Automation
            </h1>
            <p className="text-gray-300 text-lg">
              Generate unlimited viral short-form content with AI
            </p>
          </div>

          {/* API Key Input */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 mb-8">
            <label className="block text-sm font-medium mb-2">OpenAI API Key (Optional)</label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-..."
              className="w-full px-4 py-3 bg-black/30 border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <p className="text-xs text-gray-400 mt-2">Add your OpenAI key for better results, or use demo mode</p>
          </div>

          {/* Control Panel */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 mb-8">
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-sm font-medium mb-2">Video Topic</label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., Morning Routine for Success"
                  className="w-full px-4 py-3 bg-black/30 border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  onKeyPress={(e) => e.key === 'Enter' && generateVideo()}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Content Niche</label>
                <select
                  value={niche}
                  onChange={(e) => setNiche(e.target.value)}
                  className="w-full px-4 py-3 bg-black/30 border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="motivational">Motivational</option>
                  <option value="educational">Educational</option>
                  <option value="storytelling">Storytelling</option>
                  <option value="facts">Interesting Facts</option>
                  <option value="tips">Life Tips</option>
                </select>
              </div>
            </div>

            <div className="flex items-center mb-6">
              <input
                type="checkbox"
                id="autoSchedule"
                checked={autoSchedule}
                onChange={(e) => setAutoSchedule(e.target.checked)}
                className="w-4 h-4 text-purple-600 bg-black/30 border-white/20 rounded focus:ring-purple-500"
              />
              <label htmlFor="autoSchedule" className="ml-2 text-sm">
                Auto-schedule videos (1 hour apart)
              </label>
            </div>

            <div className="flex gap-4">
              <button
                onClick={generateVideo}
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:from-gray-600 disabled:to-gray-700 px-8 py-4 rounded-lg font-semibold transition-all transform hover:scale-105 disabled:scale-100"
              >
                {loading ? 'Generating...' : 'Generate Video Script'}
              </button>

              <button
                onClick={generateBulk}
                disabled={loading}
                className="px-8 py-4 bg-white/10 hover:bg-white/20 disabled:bg-white/5 border border-white/20 rounded-lg font-semibold transition-all"
              >
                Bulk Generate (5 videos)
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 text-center">
              <div className="text-3xl font-bold text-purple-400">{videos.length}</div>
              <div className="text-sm text-gray-300">Total Videos</div>
            </div>
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 text-center">
              <div className="text-3xl font-bold text-green-400">
                {videos.filter(v => v.status === 'ready').length}
              </div>
              <div className="text-sm text-gray-300">Ready</div>
            </div>
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 text-center">
              <div className="text-3xl font-bold text-yellow-400">
                {videos.filter(v => v.status === 'scheduled').length}
              </div>
              <div className="text-sm text-gray-300">Scheduled</div>
            </div>
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 text-center">
              <div className="text-3xl font-bold text-blue-400">
                {videos.filter(v => v.status === 'published').length}
              </div>
              <div className="text-sm text-gray-300">Published</div>
            </div>
          </div>

          {/* Video List */}
          <div className="space-y-4">
            {videos.map((video) => (
              <div
                key={video.id}
                className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/10"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-semibold mb-1">{video.title}</h3>
                    <p className="text-sm text-gray-400">
                      {format(video.createdAt, 'MMM d, yyyy h:mm a')}
                    </p>
                  </div>
                  <span
                    className={`px-4 py-2 rounded-full text-sm font-medium ${
                      video.status === 'generating'
                        ? 'bg-yellow-500/20 text-yellow-300'
                        : video.status === 'ready'
                        ? 'bg-green-500/20 text-green-300'
                        : video.status === 'scheduled'
                        ? 'bg-blue-500/20 text-blue-300'
                        : 'bg-purple-500/20 text-purple-300'
                    }`}
                  >
                    {video.status}
                  </span>
                </div>

                {video.script && (
                  <div className="bg-black/30 rounded-lg p-4 mb-4">
                    <p className="text-sm text-gray-300 whitespace-pre-wrap">{video.script}</p>
                  </div>
                )}

                {video.scheduledFor && (
                  <p className="text-sm text-blue-300">
                    Scheduled for: {format(video.scheduledFor, 'MMM d, yyyy h:mm a')}
                  </p>
                )}

                {video.status === 'ready' && (
                  <div className="flex gap-3 mt-4">
                    <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-medium transition-colors">
                      Schedule
                    </button>
                    <button className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg text-sm font-medium transition-colors">
                      Publish Now
                    </button>
                    <button className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg text-sm font-medium transition-colors">
                      Edit Script
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {videos.length === 0 && (
            <div className="text-center py-16 bg-white/5 rounded-xl">
              <p className="text-gray-400 text-lg">No videos yet. Generate your first one above!</p>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
