import { createElement } from 'react';
import { View } from 'react-native';
export const Video = ({ id }: { id: string }) => (
  <View style={{ width: '100%', aspectRatio: 16 / 9, borderRadius: 22, overflow: 'hidden', backgroundColor: '#000' }}>
    {createElement('iframe', { src: `https://www.youtube-nocookie.com/embed/${id}?hl=tr&rel=0&playsinline=1`, title: 'Tarif videosu', allow: 'accelerometer; autoplay; encrypted-media; fullscreen; picture-in-picture', allowFullScreen: true, referrerPolicy: 'strict-origin-when-cross-origin', style: { width: '100%', height: '100%', border: 0 } })}
  </View>
);
