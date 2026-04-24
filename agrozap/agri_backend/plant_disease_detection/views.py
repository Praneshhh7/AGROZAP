import os
import logging
from django.conf import settings
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser
from .serializers import ImageUploadSerializer
from .model_utils import load_model, predict, load_class_names

logger = logging.getLogger(__name__)

# Config paths
model_path = os.path.join(settings.BASE_DIR, "plant_disease_detection", "plant_disease_dataset", "model_weights.pth")
class_file = os.path.join(settings.BASE_DIR, "plant_disease_detection", "plant_disease_dataset", "class.txt")
num_classes = 38  # Replace with the actual number of classes

model = None
class_names = []

# Load the model and class names with safety checks
if os.path.exists(model_path):
    try:
        model = load_model(model_path, num_classes)
        logger.info(f"✅ Loaded model weights from {model_path}")
    except Exception as e:
        logger.error(f"❌ Error loading model: {e}")
else:
    logger.warning(f"⚠️ Model weights not found at {model_path}")

if os.path.exists(class_file):
    try:
        class_names = load_class_names(class_file)
        logger.info(f"✅ Loaded class names from {class_file}")
    except Exception as e:
        logger.error(f"❌ Error loading class names: {e}")
else:
    logger.warning(f"⚠️ Class names file not found at {class_file}")


class PredictDiseaseView(APIView):
    parser_classes = [MultiPartParser]

    def post(self, request, *args, **kwargs):
        serializer = ImageUploadSerializer(data=request.data)
        if serializer.is_valid():
            # Ensure the media directory exists
            media_dir = os.path.join(settings.BASE_DIR, "media")
            if not os.path.exists(media_dir):
                try:
                    os.makedirs(media_dir)
                    logger.info(f"Created media directory: {media_dir}")
                except Exception as e:
                    logger.error(f"Error creating media directory: {e}")

            # Save the uploaded image
            image_file = serializer.validated_data['image']
            file_path = os.path.join(media_dir, image_file.name)

            try:
                with open(file_path, 'wb+') as destination:
                    for chunk in image_file.chunks():
                        destination.write(chunk)
                logger.info(f"Saved file to: {file_path}")

                # Predict the disease
                if model and class_names:
                    predicted_class = predict(file_path, model, class_names)
                    logger.info(f"Predicted class: {predicted_class}")
                    return Response({'prediction': predicted_class})
                else:
                    return Response({'prediction': 'Model not loaded', 'error': 'Weights or classes missing'}, status=500)
            except Exception as e:
                logger.error(f"Error during prediction: {e}")
                return Response({'error': str(e)}, status=500)
            
        logger.error(f"Serializer errors: {serializer.errors}")
        return Response(serializer.errors, status=400)