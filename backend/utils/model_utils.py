import tensorflow as tf
import numpy as np
from PIL import Image
import io

class OPMDClassifier:
    def __init__(self, model_path):
        """
        Initialize the classifier with 4 classes
        Class sequence: Benign(0), Healthy(1), OCA(2), OPMD(3)
        """
        self.model_path = model_path
        self.model = None
        # EXACT sequence as per model training
        self.class_names = ['Benign', 'Healthy', 'OCA', 'OPMD']
        # Risk levels for each class
        self.risk_levels = {
            'Benign': 'Low Risk',
            'Healthy': 'No Risk',
            'OCA': 'Medium Risk',
            'OPMD': 'High Risk'
        }
        # EfficientNetB4 input size
        self.input_size = (380, 380)
        
    def load_model(self):
        """
        Load the Keras model from .h5 or .keras file
        """
        try:
            print(f"🔄 Loading model from: {self.model_path}")
            self.model = tf.keras.models.load_model(self.model_path)
            print("✅ Model loaded successfully!")
            print(f"📊 Model input shape: {self.model.input_shape}")
            print(f"📊 Model output shape: {self.model.output_shape}")
            print(f"📋 Classes (in order): {self.class_names}")
            print(f"   Index 0: Benign")
            print(f"   Index 1: Healthy")
            print(f"   Index 2: OCA")
            print(f"   Index 3: OPMD")
            return True
        except Exception as e:
            print(f"❌ Error loading model: {e}")
            return False
    
    def preprocess_image(self, image_bytes):
        """
        Preprocess image for model prediction
        """
        try:
            # Load image from bytes
            image = Image.open(io.BytesIO(image_bytes))
            
            # Convert to RGB if needed (remove alpha channel)
            if image.mode != 'RGB':
                image = image.convert('RGB')
            
            # Resize to model's expected input size (380x380)
            image = image.resize(self.input_size)
            
            # Convert to array and normalize to [0,1]
            image_array = np.array(image, dtype=np.float32) / 255.0
            
            # Add batch dimension (1, 380, 380, 3)
            image_array = np.expand_dims(image_array, axis=0)
            
            return image_array
            
        except Exception as e:
            print(f"❌ Error preprocessing image: {e}")
            raise
    
    def predict(self, image_bytes):
        """
        Make prediction on image
        Returns: dict with prediction and confidence
        """
        if self.model is None:
            raise ValueError("Model not loaded. Call load_model() first.")
        
        # Preprocess image
        processed_image = self.preprocess_image(image_bytes)
        
        # Make prediction
        predictions = self.model.predict(processed_image, verbose=0)[0]
        
        # Get predicted class index and confidence
        predicted_class_index = int(np.argmax(predictions))
        confidence = float(predictions[predicted_class_index])
        predicted_class = self.class_names[predicted_class_index]
        
        # Get all probabilities for all classes
        all_probabilities = {}
        for i, class_name in enumerate(self.class_names):
            all_probabilities[class_name] = float(predictions[i])
        
        # Get risk level for predicted class
        risk_level = self.risk_levels.get(predicted_class, 'Unknown')
        
        return {
            "prediction": predicted_class,
            "confidence": f"{confidence*100:.2f}%",
            "raw_confidence": confidence,
            "all_probabilities": all_probabilities,
            "class_index": predicted_class_index,
            "risk_level": risk_level,
            "class_sequence": {
                "0": "Benign",
                "1": "Healthy", 
                "2": "OCA",
                "3": "OPMD"
            }
        }
    
    def predict_batch(self, images_bytes_list):
        """
        Make predictions on multiple images
        """
        if self.model is None:
            raise ValueError("Model not loaded. Call load_model() first.")
        
        results = []
        for img_bytes in images_bytes_list:
            try:
                result = self.predict(img_bytes)
                results.append(result)
            except Exception as e:
                results.append({"error": str(e)})
        
        return results
    
    def get_model_info(self):
        """
        Get model information
        """
        if self.model is None:
            return {"status": "Model not loaded"}
        
        return {
            "model_name": "EfficientNetB4",
            "classes": self.class_names,
            "num_classes": len(self.class_names),
            "input_size": self.input_size,
            "input_shape": str(self.model.input_shape),
            "output_shape": str(self.model.output_shape),
            "class_sequence": {
                "0": "Benign",
                "1": "Healthy",
                "2": "OCA", 
                "3": "OPMD"
            },
            "risk_levels": self.risk_levels
        }
    
    def get_class_distribution(self):
        """
        Return class names with their indices
        """
        return {
            "index_0": "Benign",
            "index_1": "Healthy",
            "index_2": "OCA",
            "index_3": "OPMD"
        }