import React, { useState } from 'react';
import { useData, ServiceContent } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { Project } from '../data/projects';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Save, X, LogOut, Upload, Link as LinkIcon } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../components/ui/card';
import { Label } from '../components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { uploadImage } from '../../firebase/storage';

export default function Admin() {
  const {
    projects,
    updateProject,
    deleteProject,
    addProject,
    serviceContent,
    updateServiceContent
  } = useData();

  const { logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("services");

  // --- Service Form State ---
  const [serviceForm, setServiceForm] = useState<ServiceContent>(serviceContent);

  const handleServiceSave = () => {
    updateServiceContent(serviceForm);
    alert('Service content updated!');
  };

  // --- Project Form State (for Add/Edit) ---
  const [isProjectKXOpen, setIsProjectKXOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [uploadMode, setUploadMode] = useState<'url' | 'file'>('url');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Default empty project for adding
  const emptyProject: Omit<Project, 'id'> = {
    title: '',
    category: '',
    year: new Date().getFullYear().toString(),
    location: '',
    img: '',
    desc: '',
    heightClass: 'md:h-[60vh]'
  };

  const [projectForm, setProjectForm] = useState<Omit<Project, 'id'>>(emptyProject);

  const openAddProject = () => {
    setEditingProject(null);
    setProjectForm(emptyProject);
    setUploadMode('url');
    setUploadProgress(0);
    setIsProjectKXOpen(true);
  };

  const openEditProject = (project: Project) => {
    setEditingProject(project);
    setProjectForm({
      title: project.title,
      category: project.category,
      year: project.year,
      location: project.location,
      img: project.img,
      desc: project.desc,
      heightClass: project.heightClass
    });
    setUploadMode('url');
    setUploadProgress(0);
    setIsProjectKXOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 이미지 파일 검증
    if (!file.type.startsWith('image/')) {
      alert('이미지 파일만 업로드 가능합니다.');
      return;
    }

    // 파일 크기 제한 (5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('파일 크기는 5MB를 초과할 수 없습니다.');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      const imageUrl = await uploadImage(file, (progress) => {
        setUploadProgress(progress);
      });

      setProjectForm({ ...projectForm, img: imageUrl });
      alert('이미지가 성공적으로 업로드되었습니다!');
    } catch (error) {
      console.error('Upload failed:', error);
      alert('이미지 업로드에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleProjectSave = async () => {
    console.log('🚀 handleProjectSave 시작');

    try {
      // 빈 필드 검증
      if (!projectForm.title || !projectForm.category || !projectForm.img) {
        console.log('⚠️ 필수 필드 누락');
        alert('제목, 카테고리, 이미지는 필수 입력 항목입니다.');
        return;
      }

      console.log('💾 저장할 프로젝트 데이터:', projectForm);

      if (editingProject) {
        console.log('📝 프로젝트 수정 시작:', editingProject.id);
        await updateProject(editingProject.id, projectForm);
        console.log('✅ 프로젝트 업데이트 완료:', editingProject.id);
      } else {
        console.log('➕ 새 프로젝트 추가 시작');
        const newId = await addProject(projectForm);
        console.log('✅ 새 프로젝트 추가 완료:', newId);
      }

      console.log('🎉 저장 성공, 다이얼로그 닫기');
      setIsProjectKXOpen(false);
      alert('프로젝트가 저장되었습니다!');
    } catch (error: any) {
      console.error('❌ 저장 실패:', error);
      console.error('에러 상세:', error?.message, error?.code);
      alert('저장에 실패했습니다: ' + (error?.message || error));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link to="/">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm text-gray-500 hidden md:block">
              Manage your gallery content
            </div>
            <Button variant="outline" size="sm" onClick={() => { logout(); navigate('/'); }}>
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="mb-8">
            <TabsTrigger value="services">Service Section</TabsTrigger>
            <TabsTrigger value="projects">Page Section (Projects)</TabsTrigger>
          </TabsList>

          {/* --- SERVICE SECTION TAB --- */}
          <TabsContent value="services">
            <Card>
              <CardHeader>
                <CardTitle>Service Content</CardTitle>
                <CardDescription>Update the introductory text displayed on the home page.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="service-title">Title</Label>
                  <Input
                    id="service-title"
                    value={serviceForm.title}
                    onChange={(e) => setServiceForm({ ...serviceForm, title: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="service-subtitle">Subtitle (Serif)</Label>
                  <Input
                    id="service-subtitle"
                    value={serviceForm.subtitle}
                    onChange={(e) => setServiceForm({ ...serviceForm, subtitle: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="service-desc">Description</Label>
                  <Textarea
                    id="service-desc"
                    value={serviceForm.description}
                    onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
                    rows={4}
                  />
                </div>
              </CardContent>
              <CardFooter>
                <Button onClick={handleServiceSave} className="ml-auto">
                  <Save className="w-4 h-4 mr-2" />
                  Save Changes
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          {/* --- PROJECTS SECTION TAB --- */}
          <TabsContent value="projects">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Gallery Projects</h2>
              <Button onClick={openAddProject}>
                <Plus className="w-4 h-4 mr-2" />
                Add New Project
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((project) => (
                <Card key={project.id} className="overflow-hidden flex flex-col">
                  <div className="relative h-48 w-full bg-gray-200">
                    <img src={project.img} alt={project.title} className="w-full h-full object-cover" />
                    <div className="absolute top-2 right-2 flex gap-2">
                      <Button
                        variant="destructive"
                        size="icon"
                        className="h-8 w-8 shadow-md"
                        onClick={() => {
                          if (confirm('Are you sure you want to delete this project?')) {
                            deleteProject(project.id);
                          }
                        }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">{project.title}</CardTitle>
                    <CardDescription>{project.category} — {project.year}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-grow">
                    <p className="text-sm text-gray-600 line-clamp-3">{project.desc}</p>
                  </CardContent>
                  <CardFooter className="pt-2">
                    <Button variant="outline" className="w-full" onClick={() => openEditProject(project)}>
                      Edit Details
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {/* --- ADD/EDIT PROJECT DIALOG --- */}
        <Dialog open={isProjectKXOpen} onOpenChange={setIsProjectKXOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingProject ? 'Edit Project' : 'Add New Project'}</DialogTitle>
              <DialogDescription>
                Fill in the details for the gallery item.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    value={projectForm.title}
                    onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Input
                    id="category"
                    value={projectForm.category}
                    onChange={(e) => setProjectForm({ ...projectForm, category: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="year">Year</Label>
                  <Input
                    id="year"
                    value={projectForm.year}
                    onChange={(e) => setProjectForm({ ...projectForm, year: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    value={projectForm.location}
                    onChange={(e) => setProjectForm({ ...projectForm, location: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>이미지</Label>
                <div className="flex gap-2 mb-3">
                  <Button
                    type="button"
                    variant={uploadMode === 'url' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setUploadMode('url')}
                    className="flex items-center gap-2"
                  >
                    <LinkIcon className="w-4 h-4" />
                    URL 입력
                  </Button>
                  <Button
                    type="button"
                    variant={uploadMode === 'file' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setUploadMode('file')}
                    className="flex items-center gap-2"
                  >
                    <Upload className="w-4 h-4" />
                    파일 업로드
                  </Button>
                </div>

                {uploadMode === 'url' ? (
                  <Input
                    id="img"
                    value={projectForm.img}
                    onChange={(e) => setProjectForm({ ...projectForm, img: e.target.value })}
                    placeholder="https://..."
                  />
                ) : (
                  <div>
                    <div className="flex items-center gap-2">
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        disabled={uploading}
                        className="cursor-pointer"
                      />
                    </div>
                    {uploading && (
                      <div className="mt-2">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                        <p className="text-xs text-gray-500 mt-1">{Math.round(uploadProgress)}% 업로드 중...</p>
                      </div>
                    )}
                  </div>
                )}

                {projectForm.img && (
                  <div className="mt-2">
                    <Label className="text-xs text-gray-500">미리보기:</Label>
                    <div className="mt-1 h-40 w-full rounded-md overflow-hidden bg-gray-100 border">
                      <img src={projectForm.img} alt="Preview" className="w-full h-full object-contain" />
                    </div>
                    <p className="text-xs text-gray-400 mt-1 break-all">{projectForm.img}</p>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="desc">Description</Label>
                <Textarea
                  id="desc"
                  value={projectForm.desc}
                  onChange={(e) => setProjectForm({ ...projectForm, desc: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="heightClass">Height Style (Tailwind)</Label>
                <Input
                  id="heightClass"
                  value={projectForm.heightClass}
                  onChange={(e) => setProjectForm({ ...projectForm, heightClass: e.target.value })}
                  placeholder="e.g. md:h-[60vh]"
                />
                <p className="text-xs text-gray-500">Controls the "book" height on desktop. Use values like md:h-[50vh], md:h-[70vh].</p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsProjectKXOpen(false)} disabled={uploading}>취소</Button>
              <Button onClick={handleProjectSave} disabled={uploading || !projectForm.img}>
                {uploading ? '업로드 중...' : editingProject ? '수정' : '추가'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

      </div>
    </div>
  );
}
