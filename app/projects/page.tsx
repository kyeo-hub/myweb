'use client';

import { useEffect, useState } from 'react';
import { projectsApi } from '@/lib/api';
import { type Project } from '@/lib/types';
import { Navigation } from '@/components/layout/Navigation';
import { Footer } from '@/components/layout/Footer';

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'active' | 'featured'>('all');

  useEffect(() => {
    async function loadProjects() {
      try {
        const data = await projectsApi.getProjects();
        setProjects(data);
      } catch (error) {
        console.error('Error loading projects:', error);
      } finally {
        setLoading(false);
      }
    }
    loadProjects();
  }, []);

  const filteredProjects = projects.filter((project) => {
    if (filter === 'all') return true;
    if (filter === 'featured') return project.featured;
    if (filter === 'active') return project.status === 'active';
    return true;
  });

  const getStatusColor = (status: Project['status']) => {
    switch (status) {
      case 'active':
        return 'bg-neon-lime/20 text-neon-lime';
      case 'maintenance':
        return 'bg-neon-orange/20 text-neon-orange';
      case 'archived':
        return 'bg-gray-700 text-gray-300';
      default:
        return 'bg-gray-700 text-gray-300';
    }
  };

  const getStatusText = (status: Project['status']) => {
    switch (status) {
      case 'active':
        return '活跃';
      case 'maintenance':
        return '维护中';
      case 'archived':
        return '已归档';
      default:
        return status;
    }
  };

  return (
    <div className="min-h-screen diagonal-gradient">
      <Navigation />
      
      <main className="pt-20 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="text-neon-purple neon-text-cyan">项目</span>
            </h1>
            <p className="text-gray-300">展示我开发的各种项目</p>
          </div>

          {/* 过滤器 */}
          <div className="flex justify-center gap-4 mb-8">
            <button
              onClick={() => setFilter('all')}
              className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                filter === 'all'
                  ? 'bg-neon-purple text-black'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              全部
            </button>
            <button
              onClick={() => setFilter('active')}
              className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                filter === 'active'
                  ? 'bg-neon-purple text-black'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              活跃中
            </button>
            <button
              onClick={() => setFilter('featured')}
              className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                filter === 'featured'
                  ? 'bg-neon-purple text-black'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              精选
            </button>
          </div>

          {loading ? (
            <div className="text-center text-gray-400 py-12">加载中...</div>
          ) : filteredProjects.length > 0 ? (
            <div className="grid gap-8 md:grid-cols-2">
              {filteredProjects.map((project) => (
                <div
                  key={project.id}
                  className="bg-bg-card border border-neon-purple/30 rounded-lg overflow-hidden hover:border-neon-purple transition-all hover:shadow-[0_0_20px_rgba(153,0,255,0.3)]"
                >
                  {project.thumbnail && (
                    <div className="aspect-video bg-gray-800 relative overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={project.thumbnail}
                        alt={project.name}
                        className="w-full h-full object-cover"
                      />
                      {project.featured && (
                        <div className="absolute top-4 right-4 px-3 py-1 bg-neon-yellow text-black text-sm font-bold rounded-full">
                          精选
                        </div>
                      )}
                    </div>
                  )}
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="text-2xl font-bold text-gray-100">{project.name}</h2>
                      <span className={`px-2 py-1 text-xs rounded ${getStatusColor(project.status)}`}>
                        {getStatusText(project.status)}
                      </span>
                    </div>
                    
                    <p className="text-gray-400 mb-4">{project.description}</p>
                    
                    {project.longDescription && (
                      <p className="text-gray-300 text-sm mb-4 line-clamp-3">
                        {project.longDescription}
                      </p>
                    )}
                    
                    <div className="flex flex-wrap gap-2 mb-4">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="px-3 py-1 text-sm bg-neon-cyan/20 text-neon-cyan rounded"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      {project.links.github && (
                        <a
                          href={project.links.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 text-center px-4 py-2 bg-neon-pink/20 text-neon-pink rounded hover:bg-neon-pink hover:text-black transition-colors"
                        >
                          GitHub
                        </a>
                      )}
                      {project.links.demo && (
                        <a
                          href={project.links.demo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 text-center px-4 py-2 bg-neon-cyan/20 text-neon-cyan rounded hover:bg-neon-cyan hover:text-black transition-colors"
                        >
                          Demo
                        </a>
                      )}
                      {project.links.docs && (
                        <a
                          href={project.links.docs}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 text-center px-4 py-2 bg-neon-lime/20 text-neon-lime rounded hover:bg-neon-lime hover:text-black transition-colors"
                        >
                          文档
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-gray-400 py-12 border border-dashed border-gray-700 rounded-lg">
              暂无项目，敬请期待！
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
