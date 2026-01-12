import { ref, uploadBytesResumable, getDownloadURL, UploadTaskSnapshot } from 'firebase/storage';
import { storage } from './firebase';

/**
 * 이미지 파일을 Firebase Storage에 업로드합니다
 * @param file - 업로드할 파일
 * @param onProgress - 업로드 진행률 콜백 (0-100)
 * @returns 업로드된 파일의 다운로드 URL
 */
export async function uploadImage(
    file: File,
    onProgress?: (progress: number) => void
): Promise<string> {
    // 파일 이름 생성 (타임스탬프 + 원본 파일명)
    const timestamp = Date.now();
    const fileName = `${timestamp}_${file.name}`;
    const storageRef = ref(storage, `gallery-images/${fileName}`);

    // 업로드 작업 생성
    const uploadTask = uploadBytesResumable(storageRef, file);

    return new Promise((resolve, reject) => {
        uploadTask.on(
            'state_changed',
            (snapshot: UploadTaskSnapshot) => {
                // 진행률 계산
                const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                if (onProgress) {
                    onProgress(progress);
                }
            },
            (error) => {
                // 업로드 실패
                console.error('Upload failed:', error);
                reject(error);
            },
            async () => {
                // 업로드 성공 - 다운로드 URL 가져오기
                try {
                    const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
                    resolve(downloadURL);
                } catch (error) {
                    reject(error);
                }
            }
        );
    });
}

/**
 * 여러 이미지를 업로드합니다
 */
export async function uploadMultipleImages(
    files: File[],
    onProgress?: (fileIndex: number, progress: number) => void
): Promise<string[]> {
    const uploadPromises = files.map((file, index) =>
        uploadImage(file, (progress) => {
            if (onProgress) {
                onProgress(index, progress);
            }
        })
    );

    return Promise.all(uploadPromises);
}
