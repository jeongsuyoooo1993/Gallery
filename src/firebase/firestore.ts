import {
    collection,
    doc,
    getDocs,
    getDoc,
    addDoc,
    updateDoc,
    deleteDoc,
    onSnapshot,
    query,
    orderBy,
    Timestamp,
    QuerySnapshot,
    DocumentData
} from 'firebase/firestore';
import { db } from './firebase';
import { Project } from '../app/data/projects';

// 컬렉션 이름
const PROJECTS_COLLECTION = 'projects';
const SETTINGS_COLLECTION = 'settings';
const SERVICE_CONTENT_DOC = 'serviceContent';

// ===== Projects CRUD =====

/**
 * 모든 프로젝트를 가져옵니다
 */
export async function getAllProjects(): Promise<Project[]> {
    const q = query(collection(db, PROJECTS_COLLECTION), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
        id: doc.id,  // Firestore 문서 ID를 그대로 사용
        ...doc.data()
    } as Project));
}

/**
 * 프로젝트 실시간 리스너 등록
 */
export function subscribeToProjects(
    callback: (projects: Project[]) => void,
    onError?: (error: Error) => void
) {
    // orderBy 제거 - createdAt 필드가 없을 수 있음
    const q = collection(db, PROJECTS_COLLECTION);

    console.log('🔄 Firestore 프로젝트 구독 시작...');

    return onSnapshot(
        q,
        (snapshot: QuerySnapshot<DocumentData>) => {
            console.log('📊 Firestore 스냅샷 수신:', {
                비어있음: snapshot.empty,
                문서수: snapshot.size
            });

            const projects = snapshot.docs.map(doc => {
                const data = doc.data();
                console.log('📄 문서:', doc.id, data);

                return {
                    id: doc.id,  // Firestore 문서 ID를 그대로 사용 (문자열)
                    ...data
                } as Project;
            });

            // year 기준으로 내림차순 정렬 (최신 연도가 먼저)
            const sortedProjects = projects.sort((a: any, b: any) => {
                const aYear = parseInt(a.year) || 0;
                const bYear = parseInt(b.year) || 0;
                return bYear - aYear; // 내림차순
            });

            console.log('✅ 프로젝트 로드 완료:', sortedProjects.length, '개');
            callback(sortedProjects);
        },
        (error) => {
            console.error('❌ Firestore 에러:', error);
            console.error('에러 코드:', error.code);
            console.error('에러 메시지:', error.message);
            if (onError) onError(error as Error);
        }
    );
}

/**
 * 새 프로젝트 추가
 */
export async function addProject(projectData: Omit<Project, 'id'>): Promise<string> {
    console.log('📝 addProject 함수 시작, 데이터:', projectData);

    try {
        console.log('⏳ addDoc 호출 직전...');
        const docRef = await addDoc(collection(db, PROJECTS_COLLECTION), {
            ...projectData,
            createdAt: Timestamp.now(),
            updatedAt: Timestamp.now(),
        });

        console.log('✅ addDoc 완료, 문서 ID:', docRef.id);
        return docRef.id;
    } catch (error: any) {
        console.error('❌ addProject 에러:', error);
        console.error('에러 코드:', error?.code);
        console.error('에러 메시지:', error?.message);
        throw error;
    }
}

/**
 * 프로젝트 업데이트
 */
export async function updateProject(id: string, projectData: Partial<Project>): Promise<void> {
    const docRef = doc(db, PROJECTS_COLLECTION, id);
    await updateDoc(docRef, {
        ...projectData,
        updatedAt: Timestamp.now(),
    });
}

/**
 * 프로젝트 삭제
 */
export async function deleteProject(id: string): Promise<void> {
    const docRef = doc(db, PROJECTS_COLLECTION, id);
    await deleteDoc(docRef);
}

// ===== Service Content CRUD =====

export interface ServiceContent {
    title: string;
    subtitle: string;
    description: string;
}

/**
 * 서비스 콘텐츠 가져오기
 */
export async function getServiceContent(): Promise<ServiceContent> {
    const docRef = doc(db, SETTINGS_COLLECTION, SERVICE_CONTENT_DOC);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
        return docSnap.data() as ServiceContent;
    }

    // 기본값 반환
    return {
        title: "Restrained Splendor",
        subtitle: "Splendor",
        description: "We curate spaces that breathe. Experience the transition between void and form through our digital exhibition.",
    };
}

/**
 * 서비스 콘텐츠 실시간 리스너 등록
 */
export function subscribeToServiceContent(callback: (content: ServiceContent) => void) {
    const docRef = doc(db, SETTINGS_COLLECTION, SERVICE_CONTENT_DOC);
    return onSnapshot(docRef, (doc) => {
        if (doc.exists()) {
            callback(doc.data() as ServiceContent);
        }
    });
}

/**
 * 서비스 콘텐츠 업데이트
 */
export async function updateServiceContent(content: ServiceContent): Promise<void> {
    const docRef = doc(db, SETTINGS_COLLECTION, SERVICE_CONTENT_DOC);
    await updateDoc(docRef, {
        ...content,
        updatedAt: Timestamp.now(),
    });
}
