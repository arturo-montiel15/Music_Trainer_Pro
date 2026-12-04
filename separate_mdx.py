import sys

from audio_separator.separator import Separator

model_filename = "UVR-MDX-NET-Inst_HQ_3.onnx"


def main():
    if len(sys.argv) != 4:
        raise SystemExit("Expected input audio, output directory, and model directory.")

    input_path, output_directory, model_directory = sys.argv[1:]
    separator = Separator(
        output_dir=output_directory,
        model_file_dir=model_directory,
        output_format="WAV",
    )
    separator.load_model(model_filename=model_filename)
    output_files = separator.separate(input_path)
    if len(output_files) != 2:
        raise RuntimeError(f"Expected two MDX-Net stems, got {len(output_files)}.")


if __name__ == "__main__":
    main()
