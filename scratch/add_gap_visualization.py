import json
import os

path = r'c:\Users\DELL\Documents\new build\ai_service\model_analysis.ipynb'

if not os.path.exists(path):
    print(f"Error: {path} not found")
    exit(1)

with open(path, 'r', encoding='utf-8') as f:
    nb = json.load(f)

new_markdown = {
    "cell_type": "markdown",
    "metadata": {},
    "source": [
        "## 6. GAP Layer Visualization (Feature Activation Profile)\n",
        "The **Global Average Pooling (GAP)** layer reduces the spatial dimensions (7x7) of the last convolutional block to a single vector of 1,280 features. \n",
        "This profile represents the 'fingerprint' of the image that the ensemble classifier uses for its final decision."
    ]
}

new_code = {
    "cell_type": "code",
    "execution_count": None,
    "metadata": {},
    "outputs": [],
    "source": [
        "import tensorflow as tf\n",
        "from tensorflow.keras.applications.mobilenet_v2 import MobileNetV2, preprocess_input\n",
        "import numpy as np\n",
        "import matplotlib.pyplot as plt\n",
        "\n",
        "# 1. Load Feature Extractor (MobileNetV2 up to GAP)\n",
        "print(\"Loading MobileNetV2 for feature visualization...\")\n",
        "base_model = MobileNetV2(weights='imagenet', include_top=False, pooling='avg', input_shape=(224, 224, 3))\n",
        "\n",
        "# 2. Create a sample input\n",
        "# We use a synthetic image with some 'leaf-like' color distribution for demonstration\n",
        "sample_img = np.zeros((224, 224, 3), dtype=np.uint8)\n",
        "sample_img[:, :, 1] = 150 # Green channel high\n",
        "sample_img[50:170, 50:170, 0] = 100 # Add some red/brown patches\n",
        "\n",
        "x = np.expand_dims(sample_img, axis=0)\n",
        "x = preprocess_input(x.astype(np.float32))\n",
        "\n",
        "# 3. Extract GAP Features\n",
        "gap_features = base_model.predict(x, verbose=0)[0]\n",
        "\n",
        "# 4. Plot Feature Profile\n",
        "plt.figure(figsize=(15, 6))\n",
        "plt.title('GAP Layer Feature Activation Profile', fontsize=16, fontweight='bold', pad=20)\n",
        "\n",
        "# Line graph of 1280 features\n",
        "plt.plot(gap_features, color='#1abc9c', linewidth=1, label='Neuron Activation')\n",
        "plt.fill_between(range(len(gap_features)), gap_features, color='#1abc9c', alpha=0.2)\n",
        "\n",
        "# Styling\n",
        "plt.xlabel('Feature Index (1,280 Neurons)', fontsize=12)\n",
        "plt.ylabel('Activation Intensity', fontsize=12)\n",
        "plt.xlim(0, 1280)\n",
        "plt.ylim(0, max(gap_features) * 1.2)\n",
        "plt.grid(True, linestyle='--', alpha=0.4)\n",
        "\n",
        "# Annotate peaks\n",
        "peak_indices = np.argsort(gap_features)[-3:]\n",
        "for idx in peak_indices:\n",
        "    plt.annotate(f'Peak {idx}', \n",
        "                 xy=(idx, gap_features[idx]), \n",
        "                 xytext=(idx, gap_features[idx] + 0.1), \n",
        "                 arrowprops=dict(facecolor='black', shrink=0.05, width=1, headwidth=4),\n",
        "                 fontsize=9, ha='center')\n",
        "\n",
        "plt.legend()\n",
        "plt.show()\n",
        "\n",
        "print(f\"\\nSummary Metrics:\")\n",
        "print(f\"- Sparsity: {np.sum(gap_features == 0) / 1280:.2%} of neurons are inactive\")\n",
        "print(f\"- Max Signal: {np.max(gap_features):.4f} (Index {np.argmax(gap_features)})\")\n",
        "print(f\"- Average Signal: {np.mean(gap_features):.4f}\")"
    ]
}

nb['cells'].append(new_markdown)
nb['cells'].append(new_code)

with open(path, 'w', encoding='utf-8') as f:
    json.dump(nb, f, indent=1)

print("Successfully added GAP visualization cell to model_analysis.ipynb")
