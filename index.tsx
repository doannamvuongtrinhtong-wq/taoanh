
import React, { useState, useCallback, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleGenAI, Modality } from '@google/genai';

const App = () => {
    // API Key State
    const [apiKeyInput, setApiKeyInput] = useState('');
    const [apiKey, setApiKey] = useState<string | null>(null);
    const [isVerifying, setIsVerifying] = useState(false);
    const [verificationError, setVerificationError] = useState<string | null>(null);

    // Control Panel State
    // 1. Gender
    const [gender, setGender] = useState('Nữ');
    // 2. Overall Style
    const [overallStyle, setOverallStyle] = useState('Cổ trang');
    // 3. Hairstyle
    const [hairStyle, setHairStyle] = useState('Dài');
    const [hairColor, setHairColor] = useState('bạch kim');
    // 4. Face & Expression
    const [faceFeatures, setFaceFeatures] = useState('thon dài');
    const [expression, setExpression] = useState('lạnh lùng');
    // 5. Accessories
    const [jewelry, setJewelry] = useState('không');
    const [weapon, setWeapon] = useState('không');
    const [otherAccessory, setOtherAccessory] = useState('không');
    // 6. Aura
    const [aura, setAura] = useState('Bí ẩn');
    // 7. Body Shape
    const [bodyFigure, setBodyFigure] = useState('thon gọn');
    const [bodyDetails, setBodyDetails] = useState('eo nhỏ');
    // 8. Background
    const [backgroundEffects, setBackgroundEffects] = useState('ánh trăng mờ ảo');
    // 9. Clothing Color & Pattern
    const [clothingColor, setClothingColor] = useState('trắng ngọc');
    const [clothingPattern, setClothingPattern] = useState('vân mây');
    // 10. Clothing Description
    const [extraDesc, setExtraDesc] = useState('Một bộ trang phục cổ trang kín đáo, thanh lịch, làm từ lụa cao cấp, với các họa tiết hoa văn tinh xảo.');

    // Image & Loading State
    const [characterImage, setCharacterImage] = useState<string | null>(null);
    const [avatarImage, setAvatarImage] = useState<string | null>(null);
    const [combatImage, setCombatImage] = useState<string | null>(null);
    
    const [isGeneratingCharacter, setIsGeneratingCharacter] = useState(false);
    const [isGeneratingAvatar, setIsGeneratingAvatar] = useState(false);
    const [isGeneratingCombat, setIsGeneratingCombat] = useState(false);

    // Size State
    const [characterSize, setCharacterSize] = useState('512x768');
    const [avatarSize, setAvatarSize] = useState('256x256');
    const [combatSize, setCombatSize] = useState('512x768');
    
    const ai = useMemo(() => {
        if (!apiKey) return null;
        try {
            return new GoogleGenAI({ apiKey });
        } catch (e) {
            console.error("Lỗi khi tạo GoogleGenAI instance", e);
            setApiKey(null);
            setVerificationError("Sever hiện tại bị đóng băng");
            return null;
        }
    }, [apiKey]);
    
    const handleVerifyAndSetApiKey = useCallback(async () => {
        if (!apiKeyInput.trim()) {
            setVerificationError('Sever hiện tại bị đóng băng');
            return;
        }
        setIsVerifying(true);
        setVerificationError(null);
        try {
            const tempAi = new GoogleGenAI({ apiKey: apiKeyInput });
            // Lệnh gọi nhẹ để kiểm tra key có hợp lệ không
            await tempAi.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: 'hi',
            });
            // Nếu không có lỗi, key hợp lệ
            setApiKey(apiKeyInput);
        } catch (error) {
            console.error("Lỗi xác thực API Key:", error);
            setVerificationError('Sever hiện tại bị đóng băng');
        } finally {
            setIsVerifying(false);
        }
    }, [apiKeyInput]);

    const handleGenerateCharacter = useCallback(async () => {
        if (!ai) {
             alert("Sever hiện tại bị đóng băng");
             return;
        }
        setIsGeneratingCharacter(true);
        setCharacterImage(null);
        setAvatarImage(null);
        setCombatImage(null);
        try {
            const prompt = `
            Tạo một ảnh chân dung toàn thân, chất lượng nghệ thuật cao của một nhân vật.

            - CHỈ DẪN NGHỆ THUẬT QUAN TRỌNG: Tuyệt đối không tạo ra hình ảnh hở hang, khiêu dâm, hoặc mang tính gợi dục. Trang phục phải kín đáo và phù hợp. Tập trung vào vẻ đẹp nghệ thuật, thanh lịch.

            ### Mô tả chi tiết nhân vật:

            **1. Thông tin cơ bản:**
            - Giới tính: ${gender}
            - Phong cách tổng thể: ${overallStyle}
            - Khí chất (Aura): ${aura}

            **2. Ngoại hình:**
            - Khuôn mặt: Đường nét ${faceFeatures}, biểu cảm ${expression}.
            - Mái tóc: Kiểu ${hairStyle}, màu ${hairColor}.
            - Thân hình: Dáng ${bodyFigure}, với các chi tiết ${bodyDetails}.

            **3. Trang phục (Mô tả chi tiết và là mệnh lệnh tuyệt đối):**
            - Mô tả chính: ${extraDesc}.
            - Yêu cầu bổ sung: Sử dụng màu ${clothingColor} với hoa văn ${clothingPattern} làm chủ đạo cho thiết kế trang phục này.

            **4. Phụ kiện:**
            - Trang sức: ${jewelry === 'không' ? 'Không có' : jewelry}.
            - Vũ khí: ${weapon === 'không' ? 'Không có' : weapon}.
            - Phụ kiện khác: ${otherAccessory === 'không' ? 'Không có' : otherAccessory}.

            **5. Bối cảnh:**
            - Hiệu ứng: ${backgroundEffects}.

            **YÊU CẦU KỸ THUẬT QUAN TRỌNG:**
            - Ảnh phải là file PNG với nền trong suốt (transparent background).
            - Nhân vật phải ở trung tâm.
            `;

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash-image-preview',
                contents: { parts: [{ text: prompt }] },
                config: { responseModalities: [Modality.IMAGE, Modality.TEXT] },
            });

            const imagePart = response.candidates?.[0]?.content?.parts?.find(p => 'inlineData' in p);
            if (imagePart && 'inlineData' in imagePart) {
                const base64 = imagePart.inlineData.data;
                const mimeType = imagePart.inlineData.mimeType;
                setCharacterImage(`data:${mimeType};base64,${base64}`);
            } else {
                throw new Error("Không nhận được ảnh từ API.");
            }
        } catch (error) {
            console.error("Lỗi tạo ảnh nhân vật:", error);
            alert("Sever hiện tại bị đóng băng");
        } finally {
            setIsGeneratingCharacter(false);
        }
    }, [
        ai, gender, overallStyle, hairStyle, hairColor, faceFeatures, expression,
        jewelry, weapon, otherAccessory, aura, bodyFigure, bodyDetails,
        backgroundEffects, clothingColor, clothingPattern, extraDesc
    ]);

    const handleGenerateAvatar = useCallback(() => {
        if (!characterImage) return;

        setIsGeneratingAvatar(true);
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = characterImage;
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const [width, height] = avatarSize.split('x').map(Number);
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
                setIsGeneratingAvatar(false);
                return;
            }

            const targetAspect = width / height;
            const sHeight = img.naturalHeight / 3;
            const sWidth = sHeight * targetAspect;
            const sx = (img.naturalWidth - sWidth) / 2;
            const sy = 0;
            
            ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, width, height);
            setAvatarImage(canvas.toDataURL('image/png'));
            setIsGeneratingAvatar(false);
        };
        img.onerror = () => {
            alert('Sever hiện tại bị đóng băng');
            setIsGeneratingAvatar(false);
        };
    }, [characterImage, avatarSize]);

    const handleGenerateCombat = useCallback(async () => {
        if (!characterImage || !ai) return;

        setIsGeneratingCombat(true);
        setCombatImage(null);
        try {
            const base64Data = characterImage.split(',')[1];
            const mimeType = characterImage.match(/:(.*?);/)?.[1] || 'image/png';
            
            const imagePart = { inlineData: { data: base64Data, mimeType } };
            const textPart = { text: "Dựa trên nhân vật trong ảnh này, hãy tái tạo lại trong một tư thế chiến đấu toàn thân, năng động. Giữ nguyên mọi chi tiết về trang phục, ngoại hình và phong cách. Trang phục phải tuyệt đối kín đáo như ảnh gốc. Thân người xoay một góc 70 độ. Một tay giơ vũ khí lên theo kiểu tấn công, tay còn lại ở tư thế phòng thủ. Nếu nhân vật không có vũ khí, hãy thêm một thanh kiếm cho họ cầm. Hai chân dạng ra trong tư thế chuẩn bị tấn công. QUAN TRỌNG: Ảnh phải là file PNG với nền trong suốt (transparent background)." };

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash-image-preview',
                contents: { parts: [imagePart, textPart] },
                config: { responseModalities: [Modality.IMAGE, Modality.TEXT] },
            });
            
            const imagePartFromResponse = response.candidates?.[0]?.content?.parts?.find(p => 'inlineData' in p);
            if (imagePartFromResponse && 'inlineData' in imagePartFromResponse) {
                const base64 = imagePartFromResponse.inlineData.data;
                const mimeType = imagePartFromResponse.inlineData.mimeType;
                setCombatImage(`data:${mimeType};base64,${base64}`);
            } else {
                throw new Error("Không nhận được ảnh từ API cho ảnh chiến đấu.");
            }
        } catch (error) {
            console.error("Lỗi tạo ảnh chiến đấu:", error);
            alert("Sever hiện tại bị đóng băng");
        } finally {
            setIsGeneratingCombat(false);
        }
    }, [characterImage, ai]);

    const downloadImage = (dataUrl: string, filename: string) => {
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const renderImageCard = (
        title: string,
        image: string | null,
        isLoading: boolean,
        onGenerate: () => void,
        size: string,
        onSizeChange: (s: string) => void,
        sizeOptions: string[],
        isGenerationDisabled = false,
        isPortrait = false
    ) => (
        <div className="image-card">
            <h3>{title}</h3>
            <div className={`image-placeholder ${isPortrait ? 'portrait' : ''}`}>
                {isLoading ? <div className="loader"></div> : image ? <img src={image} alt={title} /> : <span>Chưa có ảnh</span>}
            </div>
            <div className="actions">
                <div className="size-selector">
                    <label htmlFor={`${title}-size`}>Kích thước:</label>
                    <select id={`${title}-size`} value={size} onChange={(e) => onSizeChange(e.target.value)} disabled={isLoading}>
                        {sizeOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                </div>
                <button onClick={onGenerate} disabled={isLoading || isGenerationDisabled}>
                    {isLoading ? 'Đang tạo...' : 'Tạo ảnh'}
                </button>
                <button onClick={() => downloadImage(image!, `${title.replace(/\s/g, '_')}.png`)} disabled={!image || isLoading}>
                    Tải xuống
                </button>
            </div>
        </div>
    );
    
    if (!apiKey) {
        return (
            <div className="api-key-container">
                <div className="api-key-card">
                    <h2>Nhập Api máy chủ</h2>
                    <p>Vui lòng nhập Api máy chủ để tiếp tục.</p>
                    <div className="form-group">
                        <input
                            type="password"
                            value={apiKeyInput}
                            onChange={(e) => setApiKeyInput(e.target.value)}
                            placeholder="Nhập Api máy chủ của bạn tại đây"
                            aria-label="API Key Input"
                        />
                    </div>
                    {verificationError && <p className="error-message">{verificationError}</p>}
                    <button onClick={handleVerifyAndSetApiKey} disabled={isVerifying}>
                        {isVerifying ? 'Đang kiểm tra...' : 'Xác nhận và sử dụng'}
                    </button>
                </div>
            </div>
        );
    }

    return (
        <>
            <header>
                <h1>Tạo Ảnh Nhân Vật AI</h1>
            </header>
            <div className="app-container">
                <aside className="control-panel" role="form" aria-labelledby="control-panel-heading">
                    <h2 id="control-panel-heading">Bảng Điều Khiển</h2>
                    
                    <h4>1. Giới tính</h4>
                    <div className="form-group">
                        <select value={gender} onChange={e => setGender(e.target.value)}>
                            <option value="Nam">Nam</option>
                            <option value="Nữ">Nữ</option>
                            <option value="Phi giới tính">Phi giới tính</option>
                        </select>
                    </div>

                    <h4>2. Phong cách tổng thể</h4>
                    <div className="form-group">
                        <select value={overallStyle} onChange={e => setOverallStyle(e.target.value)}>
                            <option>Cổ trang</option>
                            <option>Hiện đại</option>
                            <option>Tương lai</option>
                            <option>Fantasy</option>
                            <option>Cyberpunk</option>
                        </select>
                    </div>

                    <h4>3. Kiểu tóc</h4>
                    <div className="form-group">
                        <label>Kiểu</label>
                        <select value={hairStyle} onChange={e => setHairStyle(e.target.value)}>
                           <option>Dài</option><option>Ngắn</option><option>Xoăn</option><option>Buộc cao</option><option>Buông xõa</option>
                        </select>
                    </div>
                     <div className="form-group">
                        <label>Màu</label>
                        <select value={hairColor} onChange={e => setHairColor(e.target.value)}>
                           <option>đen tuyền</option><option>bạch kim</option><option>đỏ rượu</option><option>xanh ngọc</option><option>ombre</option>
                        </select>
                    </div>

                    <h4>4. Khuôn mặt & Biểu cảm</h4>
                    <div className="form-group">
                         <label>Đường nét</label>
                        <select value={faceFeatures} onChange={e => setFaceFeatures(e.target.value)}>
                            <option>thon dài</option><option>bầu bĩnh</option><option>góc cạnh</option>
                        </select>
                    </div>
                     <div className="form-group">
                         <label>Biểu cảm</label>
                        <select value={expression} onChange={e => setExpression(e.target.value)}>
                           <option>lạnh lùng</option><option>ngọt ngào</option><option>quyến rũ</option><option>ngây thơ</option><option>kiêu sa</option>
                        </select>
                    </div>

                    <h4>5. Phụ kiện</h4>
                     <div className="form-group">
                        <label>Trang sức</label>
                        <select value={jewelry} onChange={e => setJewelry(e.target.value)}><option value="không">Không</option><option>vòng cổ ngọc</option><option>hoa tai</option><option>vòng tay</option><option>ngọc bội</option></select>
                    </div>
                     <div className="form-group">
                        <label>Vũ khí</label>
                        <select value={weapon} onChange={e => setWeapon(e.target.value)}><option value="không">Không</option><option>kiếm</option><option>quạt</option><option>trượng</option></select>
                    </div>
                     <div className="form-group">
                        <label>Khác</label>
                        <select value={otherAccessory} onChange={e => setOtherAccessory(e.target.value)}><option value="không">Không</option><option>mạng che mặt</option><option>dải lụa bay</option><option>dây thắt eo</option></select>
                    </div>

                    <h4>6. Khí chất (Aura)</h4>
                    <div className="form-group">
                        <select value={aura} onChange={e => setAura(e.target.value)}><option>Ngây thơ</option><option>Bí ẩn</option><option>Quyến rũ</option><option>Thanh tao</option><option>Lạnh lùng</option><option>Yêu mị</option></select>
                    </div>

                    <h4>7. Thân hình</h4>
                    <div className="form-group">
                         <label>Dáng</label>
                        <select value={bodyFigure} onChange={e => setBodyFigure(e.target.value)}><option>thon gọn</option><option>mềm mại</option><option>đầy đặn</option><option>săn chắc</option></select>
                    </div>
                     <div className="form-group">
                         <label>Chi tiết</label>
                        <select value={bodyDetails} onChange={e => setBodyDetails(e.target.value)}><option>eo nhỏ</option><option>hông rộng</option><option>chân dài</option><option>ngực căng tròn</option></select>
                    </div>

                    <h4>8. Bối cảnh</h4>
                    <div className="form-group">
                        <label>Hiệu ứng</label>
                        <select value={backgroundEffects} onChange={e => setBackgroundEffects(e.target.value)}>
                            <option>ánh trăng mờ ảo</option>
                            <option>sương khói</option>
                            <option>lửa ma</option>
                            <option>cánh hoa rơi</option>
                            <option>hào quang</option>
                            <option>bụi tiên lấp lánh</option>
                            <option>vệt sáng neon</option>
                            <option>cổng không gian</option>
                            <option>mưa sao băng</option>
                            <option>sét ma thuật</option>
                            <option>bão tuyết</option>
                            <option>ánh sáng thần thánh</option>
                            <option>bong bóng ảo ảnh</option>
                        </select>
                    </div>
                    
                    <h4>9. Màu sắc & Hoa văn trang phục</h4>
                     <div className="form-group">
                        <label>Màu</label>
                        <select value={clothingColor} onChange={e => setClothingColor(e.target.value)}><option>trắng ngọc</option><option>hồng phấn</option><option>đỏ son</option><option>lam nhạt</option><option>tím mộng</option><option>đen tuyền</option></select>
                    </div>
                     <div className="form-group">
                        <label>Hoa văn</label>
                        <select value={clothingPattern} onChange={e => setClothingPattern(e.target.value)}><option>vân mây</option><option>sóng nước</option><option>hoa đào</option><option>hoa sen</option><option>mẫu đơn</option><option>chim hạc</option><option>phượng hoàng</option><option>thêu vàng bạc</option></select>
                    </div>

                    <h4>10. Mô tả trang phục (Chi tiết)</h4>
                     <div className="form-group">
                        <textarea
                           value={extraDesc}
                           onChange={e => setExtraDesc(e.target.value)}
                           rows={8}
                           aria-label="Mô tả chi tiết trang phục"
                           placeholder="Mô tả chi tiết trang phục của nhân vật để đảm bảo trang phục kín đáo. Ví dụ: Một bộ váy dài kín đáo, màu xanh ngọc, tay áo phồng..."
                        />
                    </div>

                </aside>
                <main className="image-display-area">
                    <div className="character-card-container">
                        {renderImageCard('Ảnh Nhân Vật', characterImage, isGeneratingCharacter, handleGenerateCharacter, characterSize, setCharacterSize, ['256x256', '512x768'], false, characterSize === '512x768')}
                        <p className="disclaimer-note">
                            Tác Giả ứng dụng Muvodoi đã khóa tất cả hình ảnh mang tính nude khỏa thân và nghiêm cấm sử dụng mục đích thương mại và nghiêm cấm sử dụng tuyên truyền đồ trụy. Tuyệt đối Cấm
                        </p>
                    </div>
                    {renderImageCard('Ảnh Avatar', avatarImage, isGeneratingAvatar, handleGenerateAvatar, avatarSize, setAvatarSize, ['128x128', '256x256'], !characterImage)}
                    {renderImageCard('Ảnh Chiến đấu', combatImage, isGeneratingCombat, handleGenerateCombat, combatSize, setCombatSize, ['256x256', '512x768'], !characterImage, combatSize === '512x768')}
                </main>
            </div>
        </>
    );
};

const container = document.getElementById('root');
if (container) {
    const root = createRoot(container);
    root.render(<App />);
}
