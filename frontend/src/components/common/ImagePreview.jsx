
import React, { useState, useEffect } from 'react'
import { ImagePlus, X } from 'lucide-react'

function ImagePreview({ onImageSelect }) {

    const [preview, setPreview] = useState(null)
    const [selectedFile, setSelectedFile] = useState(null)

    // Clean up preview URL
    useEffect(() => {

        return () => {
            if (preview) {
                URL.revokeObjectURL(preview)
            }
        }

    }, [preview])


    // Handle image selection
    const handleImageChange = (event) => {

        const file = event.target.files[0]

        if (!file) {
            return
        }

        // Validate image type
        if (!file.type.startsWith('image/')) {

            alert('Please select a valid image file.')

            event.target.value = ''

            return
        }

        // Validate image size (2 MB)
        if (file.size > 2 * 1024 * 1024) {

            alert('Image size should not exceed 2 MB.')

            event.target.value = ''

            return
        }

        // Create preview URL
        const imageUrl = URL.createObjectURL(file)

        setPreview(imageUrl)
        setSelectedFile(file)

        // Send file to parent
        if (onImageSelect) {
            onImageSelect(file)
        }

    }


    // Remove selected image
    const handleRemoveImage = () => {

        setPreview(null)
        setSelectedFile(null)

        if (onImageSelect) {
            onImageSelect(null)
        }

    }


    return (

        <div className="mb-5 w-full">

            {/* Label */}

            <label className="mb-3 block text-sm font-medium text-[#F4F1E9]">
                Product Image
            </label>


            {/* Upload Box */}

            {!preview ? (

                <label className="flex min-h-[200px] w-full cursor-pointer flex-col items-center justify-center gap-3 border border-dashed border-[#C6A15B] bg-[#171819] text-[#C6A15B] transition-colors duration-300 hover:bg-[#25231f]">

                    <ImagePlus size={32} />

                    <span className="text-sm text-[#F4F1E9]">
                        Click to upload image
                    </span>

                    <small className="text-[11px] text-gray-400">
                        PNG, JPG or WEBP (Maximum 2 MB)
                    </small>

                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                    />

                </label>

            ) : (

                /* Image Preview */

                <div className="relative w-full max-w-[350px] border border-white/10 bg-[#171819] p-2.5">

                    <img
                        src={preview}
                        alt="Product Preview"
                        className="block h-[220px] w-full object-contain"
                    />

                    {/* Remove Button */}

                    <button
                        type="button"
                        onClick={handleRemoveImage}
                        aria-label="Remove selected image"
                        className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center bg-[#292929] text-white transition-colors duration-300 hover:bg-[#8B2929]"
                    >

                        <X size={18} />

                    </button>

                    {/* Selected File Name */}

                    <p className="mt-2.5 break-all text-xs text-gray-400">
                        {selectedFile?.name}
                    </p>

                </div>

            )}

        </div>

    )
}

export default ImagePreview
