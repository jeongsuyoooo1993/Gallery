import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Project } from '../data/projects';
import {
  subscribeToProjects,
  addProject as firestoreAddProject,
  updateProject as firestoreUpdateProject,
  deleteProject as firestoreDeleteProject,
  subscribeToServiceContent,
  updateServiceContent as firestoreUpdateServiceContent,
  ServiceContent as FirestoreServiceContent
} from '../../firebase/firestore';

interface DataContextType {
  projects: Project[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  updateProject: (id: number, updatedData: Partial<Omit<Project, 'id'>>) => Promise<void>;
  deleteProject: (id: number) => Promise<void>;
  addProject: (newProject: Omit<Project, 'id'>) => Promise<void>;
  serviceContent: ServiceContent;
  updateServiceContent: (content: ServiceContent) => Promise<void>;
  loading: boolean;
}

export interface ServiceContent {
  title: string;
  subtitle: string;
  description: string;
}

const initialServiceContent: ServiceContent = {
  title: "Restrained Splendor",
  subtitle: "Splendor",
  description: "We curate spaces that breathe. Experience the transition between void and form through our digital exhibition.",
};

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [serviceContent, setServiceContent] = useState<ServiceContent>(initialServiceContent);
  const [loading, setLoading] = useState(true);

  // Firestore 실시간 리스너: 프로젝트
  useEffect(() => {
    const unsubscribe = subscribeToProjects((firestoreProjects) => {
      console.log('📦 Firestore에서 프로젝트 로드됨:', firestoreProjects.length, '개');
      setProjects(firestoreProjects);
      setLoading(false);
    }, (error) => {
      console.error('❌ Firestore 프로젝트 로드 실패:', error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Firestore 실시간 리스너: 서비스 콘텐츠
  useEffect(() => {
    const unsubscribe = subscribeToServiceContent((content) => {
      setServiceContent(content);
    });

    return () => unsubscribe();
  }, []);

  const updateProject = async (id: number, updatedData: Partial<Omit<Project, 'id'>>) => {
    try {
      await firestoreUpdateProject(id.toString(), updatedData);
    } catch (error) {
      console.error('Failed to update project:', error);
      throw error;
    }
  };

  const deleteProject = async (id: number) => {
    try {
      await firestoreDeleteProject(id.toString());
    } catch (error) {
      console.error('Failed to delete project:', error);
      throw error;
    }
  };

  const addProject = async (newProject: Omit<Project, 'id'>) => {
    try {
      await firestoreAddProject(newProject);
    } catch (error) {
      console.error('Failed to add project:', error);
      throw error;
    }
  };

  const updateServiceContent = async (content: ServiceContent) => {
    try {
      await firestoreUpdateServiceContent(content as FirestoreServiceContent);
    } catch (error) {
      console.error('Failed to update service content:', error);
      throw error;
    }
  };

  return (
    <DataContext.Provider value={{
      projects,
      setProjects,
      updateProject,
      deleteProject,
      addProject,
      serviceContent,
      updateServiceContent,
      loading
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
