import { View } from 'react-native';
import { WebView } from 'react-native-webview';
import { SITE } from '../lib/ayar';
export const Video = ({ id }: { id: string }) => (
  <View style={{ width: '100%', aspectRatio: 16 / 9, borderRadius: 22, overflow: 'hidden', backgroundColor: '#000' }}>
    <WebView source={{ uri: `${SITE}/oynatici.html?v=${id}` }} style={{ flex: 1, backgroundColor: '#000' }} allowsInlineMediaPlayback allowsFullscreenVideo mediaPlaybackRequiresUserAction={false} scrollEnabled={false} setSupportMultipleWindows={false} />
  </View>
);
