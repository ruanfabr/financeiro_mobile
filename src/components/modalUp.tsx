import { colors } from "@/theme/colors"
import { BottomSheetBackdrop, BottomSheetBackdropProps, BottomSheetModal, BottomSheetView } from "@gorhom/bottom-sheet"
import React, { useCallback, useMemo, useRef } from "react"


export function ModalUp({ sheetRef, snapPointValue, children }: { sheetRef: React.RefObject<BottomSheetModal | null>, snapPointValue?: string[] | null, children: React.ReactNode }){

    const snapPointsBackDrop = useMemo(() => snapPointValue??["30%", "80%"], [])
    const renderBackdrop = useCallback(
        (props: BottomSheetBackdropProps) => (
            <BottomSheetBackdrop
            {...props}
            appearsOnIndex={0}
            disappearsOnIndex={-1}
            opacity={0.55}
            pressBehavior="close"
            />
        ), [])

    return (
        <BottomSheetModal
        ref={sheetRef}
        snapPoints={snapPointsBackDrop}
        backdropComponent={renderBackdrop}
        enableOverDrag={false}
        enableDynamicSizing={false}
        backgroundStyle={{backgroundColor: colors.surface}}
        handleIndicatorStyle={{backgroundColor: colors.border, width: 40}}
        >
            <BottomSheetView style={{paddingInline: 24, paddingBottom: 45, paddingTop: 20, gap: 35}}>
                {children}
            </BottomSheetView>
        </BottomSheetModal>
    )
}