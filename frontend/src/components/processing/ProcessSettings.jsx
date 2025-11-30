import BlurSlider from "./BlurSlider";

const ProcessSettings = ({
  blurIntensity,
  onBlurChange,
  threadCount,
}) => {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
      <h3 className="text-lg font-bold text-gray-900 mb-2">
        Pengaturan Proses
      </h3>
      <p className="text-sm text-gray-500 mb-6">
        Sesuaikan parameter pemrosesan sesuai kebutuhan
      </p>

      <div className="space-y-6">
        <BlurSlider value={blurIntensity} onChange={onBlurChange} />
        <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
          <p className="text-sm text-gray-700">
            Thread otomatis: <span className="font-semibold">{threadCount}</span>
          </p>
          <p className="text-xs text-gray-500 mt-1">Menyesuaikan dengan laptop (hardwareConcurrency).</p>
        </div>
      </div>
    </div>
  );
};

export default ProcessSettings;
