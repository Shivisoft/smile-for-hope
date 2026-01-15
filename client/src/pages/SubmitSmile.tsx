import { useState, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { submissionService } from '../services/api';
import { Camera, Upload, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function SubmitSmile() {
  const { refreshUser } = useAuth();
  const navigate = useNavigate();
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [showCamera, setShowCamera] = useState(false);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
      setResult(null);
      setError(null);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0);
        canvas.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], 'smile.jpg', { type: 'image/jpeg' });
            setImage(file);
            setPreview(canvas.toDataURL());
            setShowCamera(false);
            stopCamera();
            setResult(null);
            setError(null);
          }
        }, 'image/jpeg');
      }
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setShowCamera(true);
    } catch (err) {
      console.error('Error accessing camera:', err);
      alert('Could not access camera. Please use file upload instead.');
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
    }
  };

  const handleSubmit = async () => {
    if (!image) {
      setError('Please select or capture an image');
      return;
    }

    setUploading(true);
    setError(null);
    setResult(null);

    try {
      const response = await submissionService.submitSmile(image);
      setResult(response);
      await refreshUser();
      
      // Reset form after 3 seconds
      setTimeout(() => {
        setImage(null);
        setPreview(null);
        setResult(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }, 3000);
    } catch (err: any) {
      setError(
        err.response?.data?.message || 
        err.response?.data?.error || 
        'Failed to submit smile. Please try again.'
      );
      if (err.response?.data?.remainingHours) {
        setError(
          `Please wait ${Math.ceil(err.response.data.remainingHours)} more minutes before submitting again.`
        );
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Submit Your Smile 😊</h1>
        <p className="text-gray-600 mb-6">
          Upload a selfie with a genuine smile to earn credits!
        </p>

        {/* Limits Info */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-start">
            <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5 mr-3" />
            <div className="text-sm text-blue-800">
              <p className="font-medium mb-1">Submission Limits:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Maximum 2 submissions per day</li>
                <li>6-hour gap required between submissions</li>
                <li>10 credits per verified smile</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Image Preview/Upload */}
        <div className="mb-6">
          {!preview && !showCamera && (
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center">
              <Camera className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">Choose how you want to add your photo</p>
              <div className="flex gap-4 justify-center">
                <button
                  onClick={startCamera}
                  className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors flex items-center"
                >
                  <Camera className="h-5 w-5 mr-2" />
                  Use Camera
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center"
                >
                  <Upload className="h-5 w-5 mr-2" />
                  Upload File
                </button>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
          )}

          {showCamera && (
            <div className="border-2 border-gray-300 rounded-lg p-4">
              <div className="relative">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full rounded-lg"
                />
                <canvas ref={canvasRef} className="hidden" />
              </div>
              <div className="flex gap-4 justify-center mt-4">
                <button
                  onClick={capturePhoto}
                  className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                >
                  Capture Photo
                </button>
                <button
                  onClick={() => {
                    setShowCamera(false);
                    stopCamera();
                  }}
                  className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {preview && !showCamera && (
            <div className="relative">
              <img
                src={preview}
                alt="Preview"
                className="w-full max-w-md mx-auto rounded-lg shadow-md"
              />
              <button
                onClick={() => {
                  setImage(null);
                  setPreview(null);
                  if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                  }
                }}
                className="absolute top-2 right-2 bg-red-600 text-white p-2 rounded-full hover:bg-red-700"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>

        {/* Result Messages */}
        {result && (
          <div className="mb-6 bg-success-50 border border-success-200 rounded-lg p-4">
            <div className="flex items-center">
              <CheckCircle className="h-5 w-5 text-success-600 mr-3" />
              <div>
                <p className="font-medium text-success-900">Smile Verified! 🎉</p>
                <p className="text-sm text-success-700 mt-1">
                  You earned {result.submission.creditsEarned} credits!
                  Smile score: {(result.submission.smileScore * 100).toFixed(1)}%
                </p>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center">
              <XCircle className="h-5 w-5 text-red-600 mr-3" />
              <p className="text-red-900">{error}</p>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <div className="flex justify-center">
          <button
            onClick={handleSubmit}
            disabled={!image || uploading}
            className="px-8 py-3 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center"
          >
            {uploading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Processing...
              </>
            ) : (
              <>
                <Upload className="h-5 w-5 mr-2" />
                Submit Smile
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
